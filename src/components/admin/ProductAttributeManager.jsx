import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Edit, ChevronDown, ChevronUp, X } from 'lucide-react';

export default function ProductAttributeManager() {
  const [attributes, setAttributes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState(null);

  useEffect(() => {
    loadAttributes();
  }, []);

  const loadAttributes = async () => {
    try {
      const data = await base44.entities.ProductAttribute.list('display_order');
      setAttributes(data);
    } catch (error) {
      console.error('Error loading attributes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const optionsText = formData.get('options');
    const options = optionsText
      .split('\n')
      .map(opt => opt.trim())
      .filter(opt => opt.length > 0);

    const attributeData = {
      attribute_name: formData.get('attribute_name'),
      attribute_type: formData.get('attribute_type'),
      options: options,
      is_required: formData.get('is_required') === 'on',
      display_order: parseInt(formData.get('display_order')) || 0,
      is_active: true
    };

    try {
      if (editingAttribute) {
        await base44.entities.ProductAttribute.update(editingAttribute.id, attributeData);
        setEditingAttribute(null);
      } else {
        await base44.entities.ProductAttribute.create(attributeData);
        setShowAdd(false);
      }
      loadAttributes();
      e.target.reset();
    } catch (error) {
      console.error('Error saving attribute:', error);
      alert('Error saving attribute: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this attribute? This cannot be undone.')) return;
    try {
      await base44.entities.ProductAttribute.delete(id);
      loadAttributes();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const toggleActive = async (attribute) => {
    try {
      await base44.entities.ProductAttribute.update(attribute.id, {
        is_active: !attribute.is_active
      });
      loadAttributes();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  const AttributeForm = ({ attribute }) => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="text-zinc-400">Attribute Name *</Label>
        <Input
          name="attribute_name"
          required
          defaultValue={attribute?.attribute_name}
          placeholder="e.g., Size, Color, State"
          className="bg-zinc-800 border-zinc-700 text-white"
        />
        <p className="text-xs text-zinc-500 mt-1">This is what customers will see</p>
      </div>

      <div>
        <Label className="text-zinc-400">Type</Label>
        <select
          name="attribute_type"
          defaultValue={attribute?.attribute_type || 'dropdown'}
          className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
        >
          <option value="dropdown">Dropdown (Select one option)</option>
          <option value="text">Text Input</option>
          <option value="number">Number Input</option>
        </select>
      </div>

      <div>
        <Label className="text-zinc-400">Options (one per line) *</Label>
        <textarea
          name="options"
          required
          defaultValue={attribute?.options?.join('\n') || ''}
          placeholder="Small&#10;Medium&#10;Large"
          className="flex min-h-[120px] w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white resize-none"
        />
        <p className="text-xs text-zinc-500 mt-1">Enter each option on a new line</p>
      </div>

      <div>
        <Label className="text-zinc-400">Display Order</Label>
        <Input
          name="display_order"
          type="number"
          defaultValue={attribute?.display_order || 0}
          className="bg-zinc-800 border-zinc-700 text-white"
        />
        <p className="text-xs text-zinc-500 mt-1">Lower numbers appear first</p>
      </div>

      <div className="flex items-center gap-2 p-3 bg-zinc-800/50 rounded-lg">
        <Switch name="is_required" defaultChecked={attribute?.is_required} />
        <Label className="text-zinc-400">Required field</Label>
      </div>

      <div className="flex gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (attribute) setEditingAttribute(null);
            else setShowAdd(false);
          }}
          className="flex-1 border-zinc-700 text-zinc-300"
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1 bg-red-600 hover:bg-red-700">
          {attribute ? 'Update' : 'Add'} Attribute
        </Button>
      </div>
    </form>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg text-white font-light">Product Attributes</h3>
          <p className="text-sm text-zinc-500">Define custom fields for your products (sizes, colors, states, etc.)</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="bg-red-600 hover:bg-red-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Attribute
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center text-zinc-500 py-8">Loading...</div>
      ) : attributes.length === 0 ? (
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-8 text-center text-zinc-500">
            <p>No product attributes defined yet</p>
            <p className="text-xs mt-2">Add attributes like Size, Color, or State to customize your products</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {attributes.map((attr) => (
            <Card key={attr.id} className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-white font-medium">{attr.attribute_name}</h4>
                      <Badge variant="outline" className="border-zinc-700 text-zinc-400 text-xs">
                        {attr.attribute_type}
                      </Badge>
                      {attr.is_required && (
                        <Badge className="bg-red-500/20 text-red-300 text-xs">Required</Badge>
                      )}
                      {!attr.is_active && (
                        <Badge className="bg-zinc-700 text-zinc-400 text-xs">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {attr.options?.slice(0, 5).map((opt, i) => (
                        <Badge key={i} className="bg-zinc-800 text-zinc-300 text-xs">
                          {opt}
                        </Badge>
                      ))}
                      {attr.options?.length > 5 && (
                        <Badge className="bg-zinc-800 text-zinc-400 text-xs">
                          +{attr.options.length - 5} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleActive(attr)}
                      className="text-zinc-400 hover:text-white"
                    >
                      {attr.is_active ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setEditingAttribute(attr)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(attr.id)}
                      className="text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Add Product Attribute</DialogTitle>
          </DialogHeader>
          <AttributeForm />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingAttribute} onOpenChange={(open) => !open && setEditingAttribute(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Product Attribute</DialogTitle>
          </DialogHeader>
          {editingAttribute && <AttributeForm attribute={editingAttribute} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}