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
import { Trash2, Download, Copy, Check, Package, Sparkles, Pencil, ShoppingBag, ExternalLink } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function MerchandiseManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [editingProductId, setEditingProductId] = useState(null);
  const [shopifyEnabled, setShopifyEnabled] = useState(false);
  const [shopifyStorefrontUrl, setShopifyStorefrontUrl] = useState('');
  // WHAT: Controls visibility of NFT-related fields in the form
  // WHY: ⛔ All blockchain/NFT features are legally blocked pending attorney approval
  const [nftFeaturesEnabled, setNftFeaturesEnabled] = useState(false);
  // WHAT: Controls whether BLOXoffice sync button is active
  // WHY: syncMerchandise endpoint is unverified — button disabled with explanation
  const [bloxofficeSyncVerified, setBloxofficeSyncVerified] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    product_type: '',
    category: '',
    description: '',
    image_url: '',
    stock_quantity: '',
    tax_code: '',
    is_active: true,
    preorder_settings: {
      is_preorder: false,
      collect_payment_upfront: false,
      release_date: '',
      preorder_message: '',
      merchandise_type: '',
      converts_to_soft_ticket: false,
      soft_ticket_id: '',
    },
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
    loadShopifySettings();
  }, []);

  const loadShopifySettings = async () => {
    const allSettings = await base44.entities.SiteSettings.list();
    const settingsMap = {};
    allSettings.forEach(s => { settingsMap[s.setting_key] = s.value; });
    setShopifyEnabled(settingsMap.shopify_enabled === 'true');
    setShopifyStorefrontUrl(settingsMap.shopify_storefront_url || '');
    // WHAT: Check if NFT features are enabled by admin
    // WHY: ⛔ NFT features are blocked — this flag hides NFT fields from the product form
    setNftFeaturesEnabled(settingsMap.nft_features_enabled === 'true');
    // WHAT: Check if BLOXoffice sync endpoint has been verified
    // WHY: syncMerchandise endpoint was unverified — disable button until confirmed
    setBloxofficeSyncVerified(settingsMap.bloxoffice_sync_verified === 'true');
  };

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
    const { title, price, product_type, category, description, image_url, stock_quantity, tax_code, is_active, preorder_settings, custom_attributes } = formData;

    if (!title || !price || !product_type || !category) {
      alert('Please fill in Product Name, Price, Type, and Category');
      return;
    }

    const productData = {
      title,
      price: parseFloat(price),
      product_type,
      category,
      description,
      image_url,
      stock_quantity: stock_quantity ? parseInt(stock_quantity) : null,
      tax_code: tax_code || undefined,
      is_active,
      preorder_settings: {
        is_preorder: preorder_settings.is_preorder,
        collect_payment_upfront: preorder_settings.collect_payment_upfront,
        release_date: preorder_settings.release_date || undefined,
        preorder_message: preorder_settings.preorder_message || undefined,
        merchandise_type: preorder_settings.merchandise_type || undefined,
        converts_to_soft_ticket: preorder_settings.converts_to_soft_ticket,
        soft_ticket_id: preorder_settings.soft_ticket_id || undefined,
      },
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
      category: product.category || '',
      description: product.description || '',
      image_url: product.image_url || '',
      stock_quantity: product.stock_quantity ? product.stock_quantity.toString() : '',
      tax_code: product.tax_code || '',
      is_active: product.is_active !== undefined ? product.is_active : true,
      preorder_settings: {
        is_preorder: product.preorder_settings?.is_preorder || false,
        collect_payment_upfront: product.preorder_settings?.collect_payment_upfront || false,
        release_date: product.preorder_settings?.release_date || '',
        preorder_message: product.preorder_settings?.preorder_message || '',
        merchandise_type: product.preorder_settings?.merchandise_type || '',
        converts_to_soft_ticket: product.preorder_settings?.converts_to_soft_ticket || false,
        soft_ticket_id: product.preorder_settings?.soft_ticket_id || '',
      },
      custom_attributes: {
        film: product.custom_attributes?.film || 'Seed of Doubt',
        edition: product.custom_attributes?.edition || 'forevervision',
        channel: product.custom_attributes?.channel || 'website_direct',
        territory: product.custom_attributes?.territory || 'US',
        campaign: product.custom_attributes?.campaign || '',
        referral_partner: product.custom_attributes?.referral_partner || '',
      },
    });

    // Ensure category is correctly set based on product_type when editing
    let newCategory = '';
    if (product.product_type) {
      if (product.product_type.startsWith('digital')) {
        newCategory = 'digital_streaming';
      } else if (product.product_type.startsWith('physical')) {
        newCategory = 'physical_media';
      } else if (product.product_type === 'merchandise') {
        newCategory = 'merchandise';
      }
    }
    setFormData(prev => ({ ...prev, category: newCategory }));

    setEditingProductId(product.id);
    setActiveTab('add');
  };

  const clearForm = () => {
    setFormData({
      title: '',
      price: '',
      product_type: '',
      category: '',
      description: '',
      image_url: '',
      stock_quantity: '',
      tax_code: '',
      is_active: true,
      preorder_settings: {
        is_preorder: false,
        collect_payment_upfront: false,
        release_date: '',
        preorder_message: '',
        merchandise_type: '',
        converts_to_soft_ticket: false,
        soft_ticket_id: '',
      },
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
        <TabsList className="grid w-full grid-cols-3 bg-zinc-900">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="add">Add Product</TabsTrigger>
          <TabsTrigger value="preorders">Pre-Orders</TabsTrigger>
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
                <div className="flex gap-2 items-center">
                  {shopifyEnabled && (
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30 mr-2">
                      <ShoppingBag className="w-3 h-3 mr-1" />
                      Shopify Active
                    </Badge>
                  )}
                  <Button onClick={exportToJSON} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                  {shopifyEnabled && shopifyStorefrontUrl ? (
                    <a href={shopifyStorefrontUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        Open Shopify Store
                        <ExternalLink className="ml-1 h-3 w-3" />
                      </Button>
                    </a>
                  ) : (
                    <Button onClick={syncToStripe} disabled={syncing} size="sm" className="bg-purple-600 hover:bg-purple-700">
                      <Sparkles className="mr-2 h-4 w-4" />
                      {syncing ? 'Syncing...' : 'Sync to Stripe'}
                    </Button>
                  )}
                  {/* WHAT: BLOXoffice sync button — disabled until endpoint is verified
                      WHY: syncMerchandise endpoint on BLOXoffice is unverified — could fail silently */}
                  <div className="relative group">
                    <Button 
                      onClick={syncToBLOXoffice} 
                      disabled={syncing || !bloxofficeSyncVerified} 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      {syncing ? 'Syncing...' : 'Sync to BLOXoffice'}
                    </Button>
                    {!bloxofficeSyncVerified && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-amber-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        ⚠️ BLOXoffice sync endpoint not yet verified — contact BLOXoffice team
                      </div>
                    )}
                  </div>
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
                    onValueChange={(value) => {
                      let newCategory = '';
                      if (value.startsWith('digital')) newCategory = 'digital_streaming';
                      else if (value.startsWith('physical')) newCategory = 'physical_media';
                      else if (value === 'merchandise') newCategory = 'merchandise';
                      setFormData({ ...formData, product_type: value, category: newCategory });
                    }}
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
                  <Label htmlFor="productCategory" className="text-zinc-300">Category (auto-set from Product Type)</Label>
                  <Input
                    id="productCategory"
                    value={formData.category}
                    readOnly
                    className="bg-zinc-800 border-zinc-700 text-white opacity-70 cursor-not-allowed"
                  />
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

                <div className="md:col-span-2 pt-4 border-t border-zinc-700">
                  <h3 className="text-lg font-semibold mb-4 text-white pt-4">
                    Pre-Order Settings
                  </h3>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <Switch
                      id="isPreorder"
                      checked={formData.preorder_settings.is_preorder}
                      onCheckedChange={(checked) => setFormData({
                        ...formData,
                        preorder_settings: { ...formData.preorder_settings, is_preorder: checked }
                      })}
                    />
                    <Label htmlFor="isPreorder" className="text-zinc-300">
                      Enable Pre-Order for this product
                    </Label>
                  </div>

                  {formData.preorder_settings.is_preorder && (
                    <>
                      <div className="flex items-center gap-3">
                        <Switch
                          id="collectPayment"
                          checked={formData.preorder_settings.collect_payment_upfront}
                          onCheckedChange={(checked) => setFormData({
                            ...formData,
                            preorder_settings: { ...formData.preorder_settings, collect_payment_upfront: checked }
                          })}
                        />
                        <Label htmlFor="collectPayment" className="text-zinc-300">
                          Collect payment upfront (if disabled, only registers interest)
                        </Label>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="preorderMerchandiseType" className="text-zinc-300">Pre-Order Merchandise Type</Label>
                        <Select
                          value={formData.preorder_settings.merchandise_type}
                          onValueChange={(value) => setFormData({
                            ...formData,
                            preorder_settings: { ...formData.preorder_settings, merchandise_type: value }
                          })}
                        >
                          <SelectTrigger id="preorderMerchandiseType" className="bg-zinc-800 border-zinc-700 text-white">
                            <SelectValue placeholder="Select type..." />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-800 border-zinc-700">
                            <SelectItem value="physical">Physical</SelectItem>
                            <SelectItem value="digital_ticket">Digital Ticket</SelectItem>
                            <SelectItem value="screening">Screening</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.preorder_settings.merchandise_type === 'digital_ticket' && (
                        <>
                          <div className="flex items-center gap-3">
                            <Switch
                              id="convertsToSoftTicket"
                              checked={formData.preorder_settings.converts_to_soft_ticket}
                              onCheckedChange={(checked) => setFormData({
                                ...formData,
                                preorder_settings: { ...formData.preorder_settings, converts_to_soft_ticket: checked }
                              })}
                            />
                            <Label htmlFor="convertsToSoftTicket" className="text-zinc-300">
                              Converts to Soft Ticket upon release
                            </Label>
                          </div>

                          {formData.preorder_settings.converts_to_soft_ticket && (
                            <div className="space-y-2">
                              <Label htmlFor="softTicketId" className="text-zinc-300">Soft Ticket ID (e.g., 'forevervision-ticket-id')</Label>
                              <Input
                                id="softTicketId"
                                placeholder="forevervision-ticket-id"
                                value={formData.preorder_settings.soft_ticket_id}
                                onChange={(e) => setFormData({
                                  ...formData,
                                  preorder_settings: { ...formData.preorder_settings, soft_ticket_id: e.target.value }
                                })}
                                className="bg-zinc-800 border-zinc-700 text-white"
                              />
                            </div>
                          )}
                        </>
                      )}

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="releaseDate" className="text-zinc-300">Expected Release Date</Label>
                          <Input
                            id="releaseDate"
                            type="date"
                            value={formData.preorder_settings.release_date}
                            onChange={(e) => setFormData({
                              ...formData,
                              preorder_settings: { ...formData.preorder_settings, release_date: e.target.value }
                            })}
                            className="bg-zinc-800 border-zinc-700 text-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="preorderMessage" className="text-zinc-300">Pre-Order Message (optional)</Label>
                          <Input
                            id="preorderMessage"
                            placeholder="Available Q2 2026"
                            value={formData.preorder_settings.preorder_message}
                            onChange={(e) => setFormData({
                              ...formData,
                              preorder_settings: { ...formData.preorder_settings, preorder_message: e.target.value }
                            })}
                            className="bg-zinc-800 border-zinc-700 text-white"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="md:col-span-2 pt-4 border-t border-zinc-700">
                  <h3 className="text-lg font-semibold mb-4 text-white pt-4">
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

        <TabsContent value="preorders">
          <PreOrderInterestManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PreOrderInterestManager() {
  const [preOrders, setPreOrders] = useState([]);
  const [merchandise, setMerchandise] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadPreOrders();
  }, []);

  const loadPreOrders = async () => {
    setLoading(true);
    try {
      const [preOrdersList, merchandiseList] = await Promise.all([
        base44.entities.PreOrderInterest.list(),
        base44.entities.Merchandise.list()
      ]);
      
      const merchandiseMap = {};
      merchandiseList.forEach(item => {
        merchandiseMap[item.id] = item;
      });
      
      setPreOrders(preOrdersList || []);
      setMerchandise(merchandiseMap);
    } catch (error) {
      console.error('Error loading pre-orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePreOrderStatus = async (id, newStatus) => {
    try {
      const updateData = { status: newStatus };
      if (newStatus === 'notified') {
        updateData.notified_date = new Date().toISOString();
      } else if (newStatus === 'converted') {
        updateData.converted_date = new Date().toISOString();
      }
      
      await base44.entities.PreOrderInterest.update(id, updateData);
      await loadPreOrders();
    } catch (error) {
      console.error('Error updating pre-order:', error);
      alert('Failed to update pre-order status');
    }
  };

  const filteredPreOrders = filterStatus === 'all' 
    ? preOrders 
    : preOrders.filter(po => po.status === filterStatus);

  const preOrdersByProduct = {};
  filteredPreOrders.forEach(po => {
    if (!preOrdersByProduct[po.merchandise_id]) {
      preOrdersByProduct[po.merchandise_id] = [];
    }
    preOrdersByProduct[po.merchandise_id].push(po);
  });

  if (loading) {
    return <div className="text-center text-zinc-500 py-12">Loading pre-orders...</div>;
  }

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Pre-Order Interest</CardTitle>
            <CardDescription className="text-zinc-400">
              Manage customer pre-order requests
            </CardDescription>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-48 bg-zinc-800 border-zinc-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="notified">Notified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.keys(preOrdersByProduct).length === 0 ? (
          <Alert className="bg-zinc-800 border-zinc-700">
            <Package className="h-4 w-4" />
            <AlertDescription className="text-zinc-300">
              No pre-order requests yet
            </AlertDescription>
          </Alert>
        ) : (
          Object.keys(preOrdersByProduct).map(merchandiseId => {
            const product = merchandise[merchandiseId];
            const orders = preOrdersByProduct[merchandiseId];
            
            return (
              <div key={merchandiseId} className="space-y-3">
                <h3 className="text-lg font-semibold text-white border-b border-zinc-700 pb-2">
                  {product?.title || 'Unknown Product'} ({orders.length} requests)
                </h3>
                <div className="space-y-2">
                  {orders.map(order => (
                    <Card key={order.id} className="bg-zinc-800 border-zinc-700">
                      <CardContent className="p-4">
                        <div className="grid md:grid-cols-5 gap-4 items-center">
                          <div>
                            <p className="text-sm text-zinc-500">Customer</p>
                            <p className="text-white">{order.customer_name || 'No name'}</p>
                            <p className="text-xs text-zinc-400">{order.customer_email}</p>
                          </div>
                          <div>
                            <p className="text-sm text-zinc-500">Quantity</p>
                            <p className="text-white">{order.quantity}</p>
                          </div>
                          <div>
                            <p className="text-sm text-zinc-500">Date</p>
                            <p className="text-white text-xs">
                              {new Date(order.created_date).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-zinc-500">Status</p>
                            <Badge variant={order.status === 'pending' ? 'default' : 'secondary'}>
                              {order.status}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            {order.status === 'pending' && (
                              <Button
                                size="sm"
                                onClick={() => updatePreOrderStatus(order.id, 'notified')}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                Mark Notified
                              </Button>
                            )}
                            {order.status === 'notified' && (
                              <Button
                                size="sm"
                                onClick={() => updatePreOrderStatus(order.id, 'converted')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Mark Converted
                              </Button>
                            )}
                          </div>
                        </div>
                        {order.notes && (
                          <div className="mt-3 pt-3 border-t border-zinc-700">
                            <p className="text-xs text-zinc-500">Notes:</p>
                            <p className="text-sm text-zinc-300">{order.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}