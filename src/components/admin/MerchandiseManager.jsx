import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, Download, Copy, Check, Package, Sparkles, Pencil } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function MerchandiseManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [editingProductId, setEditingProductId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    product_type: '',
    description: '',
    image_url: '',
    stock_quantity: '',
    tax_code: '',
    is_active: true,
    custom_attributes: {
      film: 'Seed of Doubt',
      edition: 'forevervision',
      channel: 'website_direct',
      territory: 'US',
      campaign: '',
      referral_partner: '',
    },
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await base44.entities.Merchandise.list();
      setProducts(response || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async () => {
    const { title, price, product_type, description, image_url, stock_quantity, tax_code, is_active, custom_attributes } = formData;

    if (!title || !price || !product_type) {
      alert('Please fill in Product Name, Price, and Type');
      return;
    }

    const productData = {
      title,
      price: parseFloat(price),
      product_type,
      description,
      image_url,
      stock_quantity: stock_quantity ? parseInt(stock_quantity) : null,
      tax_code: tax_code || undefined,
      is_active,
      custom_attributes: {
        ...custom_attributes,
        campaign: custom_attributes.campaign || undefined,
        referral_partner: custom_attributes.referral_partner || undefined,
      },
    };

    try {
      setLoading(true);
      if (editingProductId) {
        await base44.entities.Merchandise.update(editingProductId, productData);
      } else {
        await base44.entities.Merchandise.create(productData);
      }
      await loadProducts();
      clearForm();
      setEditingProductId(null);
      setActiveTab('products');
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error saving product: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      setLoading(true);
      await base44.entities.Merchandise.delete(id);
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncToStripe = async () => {
    setSyncing(true);
    try {
      const productsToSync = products.map((p) => ({
        id: p.id,
        stripe_product_id: p.stripe_product_id,
        name: p.title,
        description: p.description,
        price: p.price,
        metadata: p.custom_attributes || {},
        tax_code: p.tax_code || undefined,
      }));

      const response = await base44.functions.invoke('syncProductsToStripe', {
        products: productsToSync,
      });
      
      alert(`Synced ${response.data.summary.succeeded} products to Stripe!`);
      await loadProducts();
    } catch (error) {
      console.error('Error syncing to Stripe:', error);
      alert('Error syncing to Stripe: ' + error.message);
    } finally {
      setSyncing(false);
    }
  };

  const syncToBLOXoffice = async () => {
    setSyncing(true);
    try {
      const response = await base44.functions.invoke('syncProductsToBLOXoffice', { products });
      alert(`Synced ${response.data.summary.succeeded} products to BLOXoffice!`);
      await loadProducts();
    } catch (error) {
      console.error('Error syncing to BLOXoffice:', error);
      alert('Error syncing to BLOXoffice: ' + error.message);
    } finally {
      setSyncing(false);
    }
  };

  const editProduct = (product) => {
    setFormData({
      title: product.title,
      price: product.price.toString(),
      product_type: product.product_type,
      description: product.description || '',
      image_url: product.image_url || '',
      stock_quantity: product.stock_quantity ? product.stock_quantity.toString() : '',
      tax_code: product.tax_code || '',
      is_active: product.is_active !== undefined ? product.is_active : true,
      custom_attributes: {
        film: product.custom_attributes?.film || 'Seed of Doubt',
        edition: product.custom_attributes?.edition || 'forevervision',
        channel: product.custom_attributes?.channel || 'website_direct',
        territory: product.custom_attributes?.territory || 'US',
        campaign: product.custom_attributes?.campaign || '',
        referral_partner: product.custom_attributes?.referral_partner || '',
      },
    });
    setEditingProductId(product.id);
    setActiveTab('add');
  };

  const clearForm = () => {
    setFormData({
      title: '',
      price: '',
      product_type: '',
      description: '',
      image_url: '',
      stock_quantity: '',
      tax_code: '',
      is_active: true,
      custom_attributes: {
        film: 'Seed of Doubt',
        edition: 'forevervision',
        channel: 'website_direct',
        territory: 'US',
        campaign: '',
        referral_partner: '',
      },
    });
    setEditingProductId(null);
  };

  const exportToJSON = () => {
    const data = {
      products,
      exportDate: new Date().toISOString(),
      totalProducts: products.length,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seed-of-doubt-products.json';
    a.click();
  };

  const calculateStats = () => {
    const digitalCount = products.filter((p) => p.product_type.startsWith('digital')).length;
    const physicalCount = products.filter((p) => p.product_type.startsWith('physical')).length;
    const estimatedRevenue = products.reduce((sum, p) => sum + p.price, 0);

    return {
      totalProducts: products.length,
      digitalCount,
      physicalCount,
      estimatedRevenue,
      activeProducts: products.filter(p => p.is_active).length,
    };
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardDescription className="text-zinc-400">Total Products</CardDescription>
            <CardTitle className="text-3xl text-white">{stats.totalProducts}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardDescription className="text-zinc-400">Digital Products</CardDescription>
            <CardTitle className="text-3xl text-purple-400">{stats.digitalCount}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardDescription className="text-zinc-400">Physical Products</CardDescription>
            <CardTitle className="text-3xl text-orange-400">{stats.physicalCount}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardDescription className="text-zinc-400">Est. Revenue</CardDescription>
            <CardTitle className="text-3xl text-green-400">
              ${stats.estimatedRevenue.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 bg-zinc-900">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="add">Add Product</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Product Catalog</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Manage your film merchandise and digital products
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={exportToJSON} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                  <Button onClick={syncToStripe} disabled={syncing} size="sm" className="bg-purple-600 hover:bg-purple-700">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {syncing ? 'Syncing...' : 'Sync to Stripe'}
                  </Button>
                  <Button onClick={syncToBLOXoffice} disabled={syncing} size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {syncing ? 'Syncing...' : 'Sync to BLOXoffice'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {products.length === 0 ? (
                <Alert className="bg-zinc-800 border-zinc-700">
                  <Package className="h-4 w-4" />
                  <AlertDescription className="text-zinc-300">
                    No products yet. Add your first product using the "Add Product" tab.
                  </AlertDescription>
                </Alert>
              ) : (
                products.map((product) => (
                  <Card key={product.id} className="bg-zinc-800 border-zinc-700 hover:border-zinc-600 transition-colors">
                    <CardContent className="pt-6">
                      {product.image_url && (
                        <img src={product.image_url} alt={product.title} className="w-24 h-24 object-cover rounded-md mb-4" />
                      )}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-white">{product.title}</h3>
                            <Badge variant="secondary" className="bg-zinc-700 text-zinc-300">
                              {product.product_type.replace(/_/g, ' ')}
                            </Badge>
                            {product.stripe_product_id && (
                              <Badge variant="outline" className="text-xs border-green-500 text-green-400">
                                Stripe Synced
                              </Badge>
                            )}
                            {product.bloxoffice_product_id && (
                              <Badge variant="outline" className="text-xs border-blue-500 text-blue-400">
                                BLOXoffice Synced
                              </Badge>
                            )}
                            <Badge variant={product.is_active ? "default" : "secondary"} className="text-xs">
                              {product.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>

                          <p className="text-zinc-400 mb-4">
                            {product.description || 'No description'}
                          </p>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-zinc-500">Price:</span>
                              <span className="ml-2 font-semibold text-green-400">
                                ${product.price.toFixed(2)}
                              </span>
                            </div>
                            {product.custom_attributes?.edition && (
                              <div>
                                <span className="text-zinc-500">Edition:</span>
                                <span className="ml-2 text-zinc-300">{product.custom_attributes.edition}</span>
                              </div>
                            )}
                            {product.custom_attributes?.channel && (
                              <div>
                                <span className="text-zinc-500">Channel:</span>
                                <span className="ml-2 text-zinc-300">{product.custom_attributes.channel}</span>
                              </div>
                            )}
                            {product.custom_attributes?.territory && (
                              <div>
                                <span className="text-zinc-500">Territory:</span>
                                <span className="ml-2 text-zinc-300">{product.custom_attributes.territory}</span>
                              </div>
                            )}
                          </div>

                          {product.stock_quantity && (
                            <div className="mt-3 text-sm">
                              <span className="text-zinc-500">Stock:</span>
                              <span className="ml-2 text-orange-400 font-semibold">
                                {product.stock_quantity} units
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => editProduct(product)}
                            variant="ghost"
                            size="icon"
                            className="text-blue-400 hover:text-blue-300 hover:bg-zinc-700"
                          >
                            <Pencil className="h-5 w-5" />
                          </Button>
                          <Button
                            onClick={() => deleteProduct(product.id)}
                            variant="ghost"
                            size="icon"
                            className="text-red-400 hover:text-red-300 hover:bg-zinc-700"
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </CardTitle>
              <CardDescription className="text-zinc-400">
                {editingProductId ? 'Update product details' : 'Create a new merchandise item or digital product'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="productName" className="text-zinc-300">Product Name</Label>
                  <Input
                    id="productName"
                    placeholder="ForeverVision NFT Ticket"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productPrice" className="text-zinc-300">Price (USD)</Label>
                  <Input
                    id="productPrice"
                    type="number"
                    step="0.01"
                    placeholder="39.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productType" className="text-zinc-300">Product Type</Label>
                  <Select
                    value={formData.product_type}
                    onValueChange={(value) => setFormData({ ...formData, product_type: value })}
                  >
                    <SelectTrigger id="productType" className="bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="digital_forevervision">Digital - ForeverVision</SelectItem>
                      <SelectItem value="digital_collector_watch_now">Digital - Collector's Watch Now</SelectItem>
                      <SelectItem value="digital_watch_now">Digital - Watch Now</SelectItem>
                      <SelectItem value="physical_bluray">Physical - Blu-Ray</SelectItem>
                      <SelectItem value="physical_dvd">Physical - DVD</SelectItem>
                      <SelectItem value="physical_vhs">Physical - VHS</SelectItem>
                      <SelectItem value="merchandise">Merchandise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productImageUrl" className="text-zinc-300">Image URL</Label>
                  <Input
                    id="productImageUrl"
                    placeholder="https://example.com/image.jpg"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="isActive" className="text-zinc-300">Active Status</Label>
                  <div className="flex items-center gap-3 pt-2">
                    <Switch
                      id="isActive"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <span className="text-sm text-zinc-400">
                      {formData.is_active ? 'Product is active and visible' : 'Product is inactive'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockQuantity" className="text-zinc-300">Stock Quantity (Physical Only)</Label>
                  <Input
                    id="stockQuantity"
                    type="number"
                    placeholder="Leave blank for digital"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="productDescription" className="text-zinc-300">Description</Label>
                  <Textarea
                    id="productDescription"
                    rows={3}
                    placeholder="Product description..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="md:col-span-2 pt-4">
                  <h3 className="text-lg font-semibold mb-4 text-white">
                    Stripe Metadata (for tracking & analytics)
                  </h3>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaEdition" className="text-zinc-300">Edition</Label>
                  <Select
                    value={formData.custom_attributes.edition}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        custom_attributes: { ...formData.custom_attributes, edition: value },
                      })
                    }
                  >
                    <SelectTrigger id="metaEdition" className="bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="forevervision">ForeverVision</SelectItem>
                      <SelectItem value="collector_watch_now">Collector's Watch Now</SelectItem>
                      <SelectItem value="watch_now">Watch Now</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="limited">Limited Edition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaChannel" className="text-zinc-300">Channel</Label>
                  <Select
                    value={formData.custom_attributes.channel}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        custom_attributes: { ...formData.custom_attributes, channel: value },
                      })
                    }
                  >
                    <SelectTrigger id="metaChannel" className="bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="website_direct">Website Direct</SelectItem>
                      <SelectItem value="festival_page">Festival Page</SelectItem>
                      <SelectItem value="partner_site_A">Partner Site A</SelectItem>
                      <SelectItem value="partner_site_B">Partner Site B</SelectItem>
                      <SelectItem value="theatrical">Theatrical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaTerritory" className="text-zinc-300">Territory</Label>
                  <Select
                    value={formData.custom_attributes.territory}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        custom_attributes: { ...formData.custom_attributes, territory: value },
                      })
                    }
                  >
                    <SelectTrigger id="metaTerritory" className="bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="US">US</SelectItem>
                      <SelectItem value="EU">EU</SelectItem>
                      <SelectItem value="WORLD">WORLD</SelectItem>
                      <SelectItem value="US_CA_ONLY">US/Canada Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaCampaign" className="text-zinc-300">Campaign Tag (optional)</Label>
                  <Input
                    id="metaCampaign"
                    placeholder="e.g., halloween_2026"
                    value={formData.custom_attributes.campaign}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        custom_attributes: { ...formData.custom_attributes, campaign: e.target.value },
                      })
                    }
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="taxCode" className="text-zinc-300">Stripe Tax Code (optional)</Label>
                  <Input
                    id="taxCode"
                    placeholder="e.g., txcd_99000000"
                    value={formData.tax_code}
                    onChange={(e) => setFormData({ ...formData, tax_code: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                  <p className="text-xs text-zinc-500">Refer to <a href="https://docs.stripe.com/tax/tax-codes" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Stripe Tax Codes</a> for details.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <Button onClick={addProduct} disabled={loading} className="bg-red-600 hover:bg-red-700">
                  {loading ? (editingProductId ? 'Updating...' : 'Adding...') : (editingProductId ? 'Update Product' : 'Add Product')}
                </Button>
                <Button onClick={clearForm} variant="outline" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                  {editingProductId ? 'Cancel Edit' : 'Clear Form'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}