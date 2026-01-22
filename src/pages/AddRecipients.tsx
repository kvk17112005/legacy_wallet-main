import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Users,
  Mail,
  Phone,
  Trash2,
  Check,
  X,
  UserPlus,
  Shield,
  Loader2,
  Camera,
  Upload,
  Image as ImageIcon,
  FolderOpen,
  Percent,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Recipient {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  relationship: string | null;
  photo_url?: string | null;
}

interface Asset {
  id: string;
  name: string;
  category: string;
  estimated_value: number | null;
}

interface Allocation {
  id: string;
  asset_id: string;
  recipient_id: string;
  allocation_percentage: number;
}

const AddRecipients = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null);
  const [assigningAsset, setAssigningAsset] = useState(false);
  const [selectedAssetForAssign, setSelectedAssetForAssign] = useState<{assetId: string, percentage: string}>({assetId: "", percentage: "100"});
  const [newRecipient, setNewRecipient] = useState({
    full_name: "",
    email: "",
    phone: "",
    relationship: "",
  });

  const relationships = ["Spouse", "Child", "Sibling", "Parent", "Friend", "Charity", "Other"];

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [recipientsRes, assetsRes, allocationsRes] = await Promise.all([
        supabase.from("recipients").select("*").order("created_at", { ascending: false }),
        supabase.from("assets").select("*"),
        supabase.from("asset_allocations").select("*"),
      ]);

      if (recipientsRes.error) throw recipientsRes.error;
      if (assetsRes.error) throw assetsRes.error;
      if (allocationsRes.error) throw allocationsRes.error;

      setRecipients(recipientsRes.data || []);
      setAssets(assetsRes.data || []);
      setAllocations(allocationsRes.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Photo must be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async (recipientId: string): Promise<string | null> => {
    if (!photoFile || !user) return null;

    try {
      const fileExt = photoFile.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/recipients/${recipientId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("recipient-photos")
        .upload(filePath, photoFile);

      if (uploadError) {
        const { error: altUploadError } = await supabase.storage
          .from("asset-documents")
          .upload(`recipients/${filePath}`, photoFile);
        
        if (altUploadError) throw altUploadError;
        return `recipients/${filePath}`;
      }

      return filePath;
    } catch (error) {
      console.error("Error uploading photo:", error);
      return null;
    }
  };

  const getPhotoUrl = (photoPath: string | null | undefined): string | null => {
    if (!photoPath) return null;
    const { data } = supabase.storage
      .from(photoPath.startsWith("recipients/") ? "asset-documents" : "recipient-photos")
      .getPublicUrl(photoPath);
    return data?.publicUrl || null;
  };

  const clearPhotoSelection = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAddRecipient = async () => {
    if (!newRecipient.full_name || !user) {
      toast.error("Please enter a name");
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("recipients")
        .insert({
          user_id: user.id,
          full_name: newRecipient.full_name,
          email: newRecipient.email || null,
          phone: newRecipient.phone || null,
          relationship: newRecipient.relationship || null,
        })
        .select()
        .single();

      if (error) throw error;

      let photoUrl = null;
      if (photoFile && data) {
        setUploadingPhoto(true);
        photoUrl = await uploadPhoto(data.id);
        if (photoUrl) {
          await supabase
            .from("recipients")
            .update({ photo_url: photoUrl })
            .eq("id", data.id);
        }
        setUploadingPhoto(false);
      }
      
      setRecipients([{ ...data, photo_url: photoUrl }, ...recipients]);
      setNewRecipient({ full_name: "", email: "", phone: "", relationship: "" });
      clearPhotoSelection();
      setShowAddModal(false);
      toast.success("Recipient added successfully");
    } catch (error) {
      console.error("Error adding recipient:", error);
      toast.error("Failed to add recipient");
    } finally {
      setSaving(false);
      setUploadingPhoto(false);
    }
  };

  const handleDeleteRecipient = async (id: string) => {
    try {
      // Delete allocations first
      await supabase.from("asset_allocations").delete().eq("recipient_id", id);
      // Then delete recipient
      const { error } = await supabase.from("recipients").delete().eq("id", id);
      if (error) throw error;
      
      setRecipients(recipients.filter((r) => r.id !== id));
      toast.success("Recipient removed");
    } catch (error) {
      console.error("Error deleting recipient:", error);
      toast.error("Failed to remove recipient");
    }
  };

  const getRecipientAssets = (recipientId: string) => {
    return allocations
      .filter(a => a.recipient_id === recipientId)
      .map(allocation => {
        const asset = assets.find(a => a.id === allocation.asset_id);
        return { ...allocation, asset };
      })
      .filter(item => item.asset);
  };

  const handleAssignAsset = async (recipientId: string) => {
    if (!selectedAssetForAssign.assetId || !selectedAssetForAssign.percentage) {
      toast.error("Please select an asset and percentage");
      return;
    }

    const percentage = parseFloat(selectedAssetForAssign.percentage);
    if (percentage <= 0 || percentage > 100) {
      toast.error("Percentage must be between 1 and 100");
      return;
    }

    setAssigningAsset(true);
    try {
      const existing = allocations.find(
        a => a.asset_id === selectedAssetForAssign.assetId && a.recipient_id === recipientId
      );

      if (existing) {
        const { error } = await supabase
          .from("asset_allocations")
          .update({ allocation_percentage: percentage })
          .eq("id", existing.id);
        if (error) throw error;
        toast.success("Asset allocation updated");
      } else {
        const { error } = await supabase
          .from("asset_allocations")
          .insert({
            asset_id: selectedAssetForAssign.assetId,
            recipient_id: recipientId,
            allocation_percentage: percentage,
          });
        if (error) throw error;
        toast.success("Asset assigned to recipient");
      }

      await fetchData();
      setShowAssignModal(null);
      setSelectedAssetForAssign({ assetId: "", percentage: "100" });
    } catch (error) {
      console.error("Error assigning asset:", error);
      toast.error("Failed to assign asset");
    } finally {
      setAssigningAsset(false);
    }
  };

  const handleRemoveAllocation = async (allocationId: string) => {
    try {
      const { error } = await supabase
        .from("asset_allocations")
        .delete()
        .eq("id", allocationId);
      if (error) throw error;
      toast.success("Asset allocation removed");
      await fetchData();
    } catch (error) {
      console.error("Error removing allocation:", error);
      toast.error("Failed to remove allocation");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link to="/assets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Assets
          </Link>

          {/* Progress Indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center gap-2">
                <div className={`progress-step ${step === 3 ? "progress-step-active" : step < 3 ? "progress-step-completed" : "progress-step-pending"}`}>
                  {step < 3 ? <Check className="w-4 h-4" /> : step}
                </div>
                {step < 5 && <div className={`w-8 h-0.5 ${step < 3 ? "bg-gold" : "bg-border"}`} />}
              </div>
            ))}
          </div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <h1 className="heading-section text-foreground mb-2">Add Recipients</h1>
              <p className="text-muted-foreground">Add recipients and assign assets to them.</p>
            </div>
            <Button variant="gold" className="gap-2" onClick={() => setShowAddModal(true)}>
              <UserPlus className="w-4 h-4" />
              Add Recipient
            </Button>
          </motion.div>

          {/* Recipients List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4 mb-8"
          >
            {recipients.map((recipient) => {
              const recipientAssets = getRecipientAssets(recipient.id);
              return (
                <div key={recipient.id} className="card-elevated">
                  <div className="flex items-start gap-4 p-4">
                    {recipient.photo_url ? (
                      <img
                        src={getPhotoUrl(recipient.photo_url) || ""}
                        alt={recipient.full_name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-gold/20"
                      />
                    ) : null}
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-navy to-navy-light flex items-center justify-center text-primary-foreground font-semibold text-lg ${recipient.photo_url ? "hidden" : ""}`}>
                      {recipient.full_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{recipient.full_name}</h3>
                        {recipient.relationship && (
                          <span className="px-2 py-0.5 rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
                            {recipient.relationship}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                        {recipient.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {recipient.email}
                          </span>
                        )}
                        {recipient.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {recipient.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <button 
                      className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                      onClick={() => handleDeleteRecipient(recipient.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>

                  {/* Asset Assignment Section */}
                  <div className="px-4 pb-4 border-t border-border pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-gold" />
                        Assigned Assets
                      </h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAssignModal(recipient.id)}
                        className="gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Assign Asset
                      </Button>
                    </div>
                    
                    {recipientAssets.length > 0 ? (
                      <div className="space-y-2">
                        {recipientAssets.map((allocation) => (
                          <div
                            key={allocation.id}
                            className="flex items-center justify-between p-2 bg-secondary/30 rounded-lg"
                          >
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {allocation.asset?.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {allocation.asset?.category?.replace("_", " ")}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-gold">
                                {allocation.allocation_percentage}%
                              </span>
                              <button
                                onClick={() => handleRemoveAllocation(allocation.id)}
                                className="p-1 hover:bg-destructive/10 rounded transition-colors"
                              >
                                <Trash2 className="w-3 h-3 text-destructive" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground text-center py-2">
                        No assets assigned yet
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {recipients.length === 0 && (
              <div className="card-elevated text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">No recipients yet</h3>
                <p className="text-muted-foreground mb-4">Add the people who will receive your legacy.</p>
                <Button variant="gold" onClick={() => setShowAddModal(true)} className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Your First Recipient
                </Button>
              </div>
            )}
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between"
          >
            <Link to="/assets">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Secure & Encrypted
              </p>
              <Link to="/review">
                <Button variant="gold" className="gap-2">
                  Continue to Review
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Add Recipient Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm"
            onClick={() => {
              setShowAddModal(false);
              clearPhotoSelection();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card-elevated w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-semibold text-foreground">Add Recipient</h2>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    clearPhotoSelection();
                  }}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Photo Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Profile Photo (Optional)
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {photoPreview ? (
                      <div className="relative">
                        <img
                          src={photoPreview}
                          alt="Preview"
                          className="w-20 h-20 rounded-full object-cover border-2 border-gold/20"
                        />
                        <button
                          onClick={clearPhotoSelection}
                          className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-destructive text-white flex items-center justify-center text-xs hover:bg-destructive/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-navy to-navy-light flex items-center justify-center border-2 border-dashed border-border">
                        <Camera className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </div>
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2"
                    >
                      {photoPreview ? (
                        <>
                          <ImageIcon className="w-4 h-4" />
                          Change Photo
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          Upload Photo
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1">Max 5MB</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Full Name *
                  </label>
                  <Input
                    value={newRecipient.full_name}
                    onChange={(e) => setNewRecipient({ ...newRecipient, full_name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email (Optional)
                  </label>
                  <Input
                    type="email"
                    value={newRecipient.email}
                    onChange={(e) => setNewRecipient({ ...newRecipient, email: e.target.value })}
                    placeholder="john@example.com"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Phone (Optional)
                  </label>
                  <Input
                    type="tel"
                    value={newRecipient.phone}
                    onChange={(e) => setNewRecipient({ ...newRecipient, phone: e.target.value })}
                    placeholder="+1 234 567 8900"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Relationship (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {relationships.map((rel) => (
                      <button
                        key={rel}
                        type="button"
                        onClick={() => setNewRecipient({ ...newRecipient, relationship: rel })}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                          newRecipient.relationship === rel
                            ? "bg-gold text-primary font-medium"
                            : "bg-secondary text-foreground hover:bg-secondary/80"
                        }`}
                      >
                        {rel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="ghost" className="flex-1" onClick={() => { setShowAddModal(false); clearPhotoSelection(); }}>
                  Cancel
                </Button>
                <Button variant="gold" className="flex-1" onClick={handleAddRecipient} disabled={saving || uploadingPhoto}>
                  {saving || uploadingPhoto ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {uploadingPhoto ? "Uploading..." : "Saving..."}
                    </>
                  ) : (
                    "Add Recipient"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assign Asset Modal */}
      <AnimatePresence>
        {showAssignModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm"
            onClick={() => {
              setShowAssignModal(null);
              setSelectedAssetForAssign({ assetId: "", percentage: "100" });
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card-elevated w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-serif text-lg font-semibold text-foreground">Assign Asset</h3>
                <button
                  onClick={() => {
                    setShowAssignModal(null);
                    setSelectedAssetForAssign({ assetId: "", percentage: "100" });
                  }}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {assets.length === 0 ? (
                <div className="text-center py-8">
                  <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No assets available. Add assets first.</p>
                  <Link to="/assets">
                    <Button variant="outline" size="sm">
                      Go to Assets
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Select Asset
                    </label>
                    <select
                      value={selectedAssetForAssign.assetId}
                      onChange={(e) => setSelectedAssetForAssign({ ...selectedAssetForAssign, assetId: e.target.value })}
                      className="input-elevated w-full"
                    >
                      <option value="">Choose an asset</option>
                      {assets.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.name} - ${asset.estimated_value?.toLocaleString() || "0"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Allocation Percentage
                    </label>
                    <div className="relative">
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        value={selectedAssetForAssign.percentage}
                        onChange={(e) => setSelectedAssetForAssign({ ...selectedAssetForAssign, percentage: e.target.value })}
                        placeholder="100"
                        className="pr-12"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter percentage (1-100) of this asset to assign to the recipient
                    </p>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      variant="ghost"
                      className="flex-1"
                      onClick={() => {
                        setShowAssignModal(null);
                        setSelectedAssetForAssign({ assetId: "", percentage: "100" });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="gold"
                      className="flex-1"
                      onClick={() => handleAssignAsset(showAssignModal)}
                      disabled={assigningAsset || !selectedAssetForAssign.assetId}
                    >
                      {assigningAsset ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Assigning...
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Assign Asset
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddRecipients;
