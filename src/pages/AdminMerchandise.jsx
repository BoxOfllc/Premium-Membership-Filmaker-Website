import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Trash2, Edit, ExternalLink, 
  ShoppingBag, Loader2, Upload, DollarSign, Package
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductAttributeManager from "../components/admin/ProductAttributeManager";

export default function AdminMerchandise() {
  const [products, setProducts] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('products');

  useEffect(() => {
    checkAuth();
    loadProducts();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadProducts = async () => {
    try {
      const [productsData, attributesData] = await Promise.all([
        base44.entities.Merchandise.list('-display_order'),
        base44.entities.ProductAttribute.filter({ is_active: true }, 'display_order')
      ]);
      setProducts(productsData);
      setAttributes(attributesData);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    let imageUrl = formData.get('existing_image_url');

    try {
      // Upload image if provided
      const imageFile = formData.get('image');
      if (imageFile && imageFile.size > 0) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: imageFile });
        imageUrl = file_url;
      }

      // Collect custom attributes
      const customAttributes = {};
      attributes.forEach(attr => {
        const value = formData.get(`attr_${attr.id}`);
        if (value) {
          customAttributes[attr.attribute_name] = value;
        }
      });

      const productData = {
        title: formData.get('title'),
        description: formData.get('description'),
        product_type: formData.get('product_type'),
        price: parseFloat(formData.get('price')),
        image_url: imageUrl || null,
        stock_quantity: formData.get('product_type') === 'physical' ? parseInt(formData.get('stock_quantity')) : 0,
        category: formData.get('category'),
        display_order: parseInt(formData.get('display_order')) || 0,
        custom_attributes: customAttributes,
        is_active: true
      };

      // Add NFT fields if type is NFT
      if (formData.get('product_type') === 'nft') {
        productData.nft_contract_address = formData.get('nft_contract_address') || null;
        productData.nft_metadata_url = formData.get('nft_metadata_url') || null;
      }

      await base44.entities.Merchandise.create(productData);
      
      setShowAdd(false);
      loadProducts();
      e.target.reset();
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Error adding product: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    let imageUrl = editingProduct.image_url;

    try {
      const imageFile = formData.get('image');
      if (imageFile && imageFile.size > 0) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: imageFile });
        imageUrl = file_url;
      }

      // Collect custom attributes
      const customAttributes = {};
      attributes.forEach(attr => {
        const value = formData.get(`attr_${attr.id}`);
        if (value) {
          customAttributes[attr.attribute_name] = value;
        }
      });

      const productData = {
        title: formData.get('title'),
        description: formData.get('description'),
        product_type: formData.get('product_type'),
        price: parseFloat(formData.get('price')),
        image_url: imageUrl,
        stock_quantity: formData.get('product_type') === 'physical' ? parseInt(formData.get('stock_quantity')) : 0,
        category: formData.get('category'),
        display_order: parseInt(formData.get('display_order')) || 0,
        custom_attributes: customAttributes,
        is_active: editingProduct.is_active
      };

      if (formData.get('product_type') === 'nft') {
        productData.nft_contract_address = formData.get('nft_contract_address') || null;
        productData.nft_metadata_url = formData.get('nft_metadata_url') || null;
      }

      await base44.entities.Merchandise.update(editingProduct.id, productData);
      
      setShowEdit(false);
      setEditingProduct(null);
      loadProducts();
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Error updating product: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    
    try {
      await base44.entities.Merchandise.delete(id);
      loadProducts();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const toggleActive = async (product) => {
    try {
      await base44.entities.Merchandise.update(product.id, {
        is_active: !product.is_active
      });
      loadProducts();
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const syncWithBloxoffice = async () => {
    setIsSyncing(true);
    try {
      await base44.functions.invoke('syncMerchandise');
      loadProducts();
      alert('Successfully synced with BLOXoffice marketplace');
    } catch (error) {
      console.error('Error syncing:', error);
      alert('Error syncing with BLOXoffice: ' + error.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const ProductForm = ({ product, onSubmit, onCancel }) => {
    const [productType, setProductType] = useState(product?.product_type || 'physical');

    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title" className="text-zinc-400">Product Name *</Label>
          <Input
            id="title"
            name="title"
            required
            defaultValue={product?.title}
            className="bg-zinc-800 border-zinc-700 text-white"
          />
        </div>

        <div>
          <Label htmlFor="description" className="text-zinc-400">Description *</Label>
          <Textarea
            id="description"
            name="description"
            required
            defaultValue={product?.description}
            className="bg-zinc-800 border-zinc-700 text-white h-24"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="product_type" className="text-zinc-400">Product Type *</Label>
            <select
              id="product_type"
              name="product_type"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              required
              className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            >
              <option value="physical">Physical Product</option>
              <option value="nft">NFT (Serialized)</option>
              <option value="digital">Digital Product</option>
            </select>
          </div>

          <div>
            <Label htmlFor="category" className="text-zinc-400">Category</Label>
            <select
              id="category"
              name="category"
              defaultValue={product?.category || 'other'}
              className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            >
              <option value="apparel">Apparel</option>
              <option value="collectible">Collectible</option>
              <option value="poster">Poster</option>
              <option value="limited_edition">Limited Edition</option>
              <option value="nft">NFT</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price" className="text-zinc-400">Price (USD) *</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              required
              defaultValue={product?.price}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>

          {productType === 'physical' && (
            <div>
              <Label htmlFor="stock_quantity" className="text-zinc-400">Stock Quantity</Label>
              <Input
                id="stock_quantity"
                name="stock_quantity"
                type="number"
                defaultValue={product?.stock_quantity || 0}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
          )}

          <div>
            <Label htmlFor="display_order" className="text-zinc-400">Display Order</Label>
            <Input
              id="display_order"
              name="display_order"
              type="number"
              defaultValue={product?.display_order || 0}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        {productType === 'nft' && (
          <div className="space-y-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <h4 className="text-sm font-medium text-purple-300">NFT Configuration</h4>
            <div>
              <Label htmlFor="nft_contract_address" className="text-zinc-400">Contract Address</Label>
              <Input
                id="nft_contract_address"
                name="nft_contract_address"
                placeholder="0x..."
                defaultValue={product?.nft_contract_address}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="nft_metadata_url" className="text-zinc-400">Metadata URL (IPFS)</Label>
              <Input
                id="nft_metadata_url"
                name="nft_metadata_url"
                placeholder="ipfs://..."
                defaultValue={product?.nft_metadata_url}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <p className="text-xs text-zinc-500">
              NFTs will be minted through BLOXoffice marketplace with serialized editions
            </p>
          </div>
        )}

        <div>
          <Label htmlFor="image" className="text-zinc-400">Product Image</Label>
          <Input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            className="bg-zinc-800 border-zinc-700 text-white"
          />
          {product?.image_url && (
            <div className="mt-2">
              <img src={product.image_url} alt="Current" className="w-32 h-32 object-cover rounded" />
              <input type="hidden" name="existing_image_url" value={product.image_url} />
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1 border-zinc-700 text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : product ? 'Update Product' : 'Add Product'}
          </Button>
        </div>
      </form>
    );
  };

  const productTypeColors = {
    physical: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    nft: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    digital: 'bg-green-500/20 text-green-300 border-green-500/30'
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">Merchandise Manager</h1>
                <p className="text-zinc-500 text-sm mt-1">Manage products and NFTs via BLOXoffice marketplace</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={syncWithBloxoffice}
                disabled={isSyncing}
                variant="outline"
                className="border-zinc-700 text-zinc-300"
              >
                {isSyncing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ExternalLink className="w-4 h-4 mr-2" />}
                Sync with BLOXoffice
              </Button>
              <Dialog open={showAdd} onOpenChange={setShowAdd}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-white">Add New Product</DialogTitle>
                  </DialogHeader>
                  <ProductForm onSubmit={handleAdd} onCancel={() => setShowAdd(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="grid grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Total Products</p>
              <p className="text-2xl text-white font-light">{products.length}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Active Products</p>
              <p className="text-2xl text-white font-light">{products.filter(p => p.is_active).length}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">NFT Items</p>
              <p className="text-2xl text-white font-light">{products.filter(p => p.product_type === 'nft').length}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Physical Items</p>
              <p className="text-2xl text-white font-light">{products.filter(p => p.product_type === 'physical').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="products" className="data-[state=active]:bg-zinc-800">
              Products
            </TabsTrigger>
            <TabsTrigger value="attributes" className="data-[state=active]:bg-zinc-800">
              Product Attributes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            {isLoading ? (
              <div className="text-center text-zinc-500 py-12">Loading...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">No merchandise added yet</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="bg-zinc-900 border-zinc-800 overflow-hidden">
                <div className="aspect-square relative bg-zinc-800">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-zinc-700" />
                    </div>
                  )}
                  {!product.is_active && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Badge variant="outline" className="border-zinc-500 text-zinc-300">
                        Inactive
                      </Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-white font-medium mb-1">{product.title}</h3>
                      <p className="text-sm text-zinc-400 line-clamp-2">{product.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3 mb-3">
                    <Badge className={productTypeColors[product.product_type]}>
                      {product.product_type}
                    </Badge>
                    {product.product_type === 'physical' && (
                      <Badge variant="outline" className="border-zinc-700 text-zinc-400">
                        Stock: {product.stock_quantity}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                    <div className="text-xl text-white font-light flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {product.price.toFixed(2)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={product.is_active}
                        onCheckedChange={() => toggleActive(product)}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setEditingProduct(product);
                          setShowEdit(true);
                        }}
                        className="text-zinc-400 hover:text-white"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(product.id)}
                        className="text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  {product.product_type === 'nft' && product.nft_contract_address && (
                    <div className="mt-3 pt-3 border-t border-zinc-800">
                      <p className="text-xs text-purple-400">
                        NFT Contract: {product.nft_contract_address.slice(0, 6)}...{product.nft_contract_address.slice(-4)}
                      </p>
                    </div>
                  )}
                  {product.custom_attributes && Object.keys(product.custom_attributes).length > 0 && (
                    <div className="mt-3 pt-3 border-t border-zinc-800">
                      <p className="text-xs text-zinc-500 mb-2">Product Options:</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(product.custom_attributes).map(([key, value]) => (
                          <Badge key={key} variant="outline" className="border-zinc-700 text-zinc-400 text-xs">
                            {key}: {value}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
          </TabsContent>

          <TabsContent value="attributes" className="mt-6">
            <ProductAttributeManager />
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Product</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <ProductForm
              product={editingProduct}
              onSubmit={handleUpdate}
              onCancel={() => {
                setShowEdit(false);
                setEditingProduct(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* BLOXoffice Info */}
      <div className="max-w-7xl mx-auto px-6 pb-12">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white text-base font-light flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-red-500" />
              BLOXoffice Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-400 space-y-2">
            <p>• Products sync with BLOXoffice marketplace for streamlined fulfillment</p>
            <p>• NFTs are minted as serialized editions through BLOXoffice smart contracts</p>
            <p>• Physical products integrate with BLOXoffice shipping and inventory systems</p>
            <p>• Revenue from merchandise sales appears in your Revenue Analytics dashboard</p>
            <a 
              href="https://bloxoffice.net" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 mt-2"
            >
              Visit BLOXoffice Marketplace <ExternalLink className="w-3 h-3" />
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}