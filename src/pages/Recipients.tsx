import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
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
  Edit2,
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
  is_verified: boolean;
  photo_url?: string | null;
}

const Recipients = () => {
  const { user } = useAuth();
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [willStatus, setWillStatus] = useState<string>("");
  const [newRecipient, setNewRecipient] = useState({
    full_name: "",
    email: "",
    phone: "",
    relationship: "",
  });

  const relationships = ["Spouse", "Child", "Sibling", "Parent", "Friend", "Charity", "Other"];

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
        // If bucket doesn't exist, try asset-documents bucket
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
    
    // Try to get public URL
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

  useEffect(() => {
    if (user) fetchRecipients();
  }, [user]);

  const [allocations, setAllocations] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null);
  const [assigningAsset, setAssigningAsset] = useState(false);
  const [selectedAssetForAssign, setSelectedAssetForAssign] = useState<{assetId: string, percentage: string}>({assetId: "", percentage: "100"});

  const fetchRecipients = async () => {
    try {
      const [recipientsRes, willRes, allocationsRes, assetsRes] = await Promise.all([
        supabase.from("recipients").select("*").order("created_at", { ascending: false }),
        supabase.from("wills").select("status").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("asset_allocations").select("*"),
        supabase.from("assets").select("*"),
      ]);

      if (recipientsRes.error) throw recipientsRes.error;
      if (allocationsRes.error) throw allocationsRes.error;
      if (assetsRes.error) throw assetsRes.error;
      if (recipientsRes.data) setRecipients(recipientsRes.data);
      if (willRes.data) setWillStatus(willRes.data.status || "");
      if (allocationsRes.data) setAllocations(allocationsRes.data);
      if (assetsRes.data) setAssets(assetsRes.data);
    } catch (error) {
      console.error("Error fetching recipients:", error);
      toast.error("Failed to load recipients");
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecipient = async () => {
    if (isFinalized) {
      toast.error("Cannot add recipients after will is finalized");
      return;
    }
    if (!newRecipient.full_name || !user) {
      toast.error("Please enter a name");
      return;
    }

    setSaving(true);
    try {
      // First create the recipient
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
      
      // Upload photo if selected
      if (photoFile && data) {
        setUploadingPhoto(true);
        photoUrl = await uploadPhoto(data.id);
        
        if (photoUrl) {
          // Update recipient with photo URL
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
    if (willStatus === "completed") {
      toast.error("Cannot delete recipients after will is finalized");
      return;
    }
    
    // Check if recipient has allocations (old recipient)
    const hasAllocations = allocations.some(a => a.recipient_id === id);
    if (hasAllocations) {
      toast.error("Cannot delete recipients that have asset allocations. They are read-only.");
      return;
    }
    
    try {
      const { error } = await supabase.from("recipients").delete().eq("id", id);
      if (error) throw error;
      
      setRecipients(recipients.filter((r) => r.id !== id));
      toast.success("Recipient removed");
    } catch (error) {
      console.error("Error deleting recipient:", error);
      toast.error("Failed to remove recipient");
    }
  };

  const isFinalized = willStatus === "completed";
  // Check if we're in will creation mode (draft, in_progress, or review)
  const isCreatingWill = willStatus === "draft" || willStatus === "in_progress" || willStatus === "review" || willStatus === "";
  
  // Check if recipient has allocations (old recipient - read-only)
  const hasAllocations = (recipientId: string) => {
    return allocations.some(a => a.recipient_id === recipientId);
  };

  // Get recipient's allocated assets
  const getRecipientAssets = (recipientId: string) => {
    return allocations
      .filter(a => a.recipient_id === recipientId)
      .map(allocation => {
        const asset = assets.find(a => a.id === allocation.asset_id);
        return { ...allocation, asset };
      })
      .filter(item => item.asset);
  };

  // Handle asset assignment to recipient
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
      // Check if allocation already exists
      const existing = allocations.find(
        a => a.asset_id === selectedAssetForAssign.assetId && a.recipient_id === recipientId
      );

      if (existing) {
        // Update existing allocation
        const { error } = await supabase
          .from("asset_allocations")
          .update({ allocation_percentage: percentage })
          .eq("id", existing.id);
        
        if (error) throw error;
        toast.success("Asset allocation updated");
      } else {
        // Create new allocation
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

      // Refresh data
      await fetchRecipients();
      setShowAssignModal(null);
      setSelectedAssetForAssign({ assetId: "", percentage: "100" });
    } catch (error) {
      console.error("Error assigning asset:", error);
      toast.error("Failed to assign asset");
    } finally {
      setAssigningAsset(false);
    }
  };

  // Handle remove asset allocation
  const handleRemoveAllocation = async (allocationId: string) => {
    if (isFinalized) {
      toast.error("Cannot modify allocations after will is finalized");
      return;
    }

    try {
      const { error } = await supabase
        .from("asset_allocations")
        .delete()
        .eq("id", allocationId);
      
      if (error) throw error;
      toast.success("Asset allocation removed");
      await fetchRecipients();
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
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center gap-2">
                <div className={`progress-step ${step === 4 ? "progress-step-active" : "progress-step-completed"}`}>
                  {step < 4 ? <Check className="w-4 h-4" /> : step}
                </div>
                {step < 4 && <div className="w-8 h-0.5 bg-border" />}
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
              <h1 className="heading-section text-foreground mb-2">
                {isFinalized ? "View Recipients" : "Add Recipients"}
              </h1>
              <p className="text-muted-foreground">
                {isFinalized 
                  ? "Your will has been finalized. This is a read-only view."
                  : "Specify who will receive your assets and messages."}
              </p>
              {isFinalized && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage/30 border border-sage text-xs">
                  <Shield className="w-3 h-3 text-sage-dark" />
                  <span className="text-foreground">Will Finalized - View Only</span>
                </div>
              )}
            </div>
            {isCreatingWill && (
              <Button variant="gold" className="gap-2" onClick={() => setShowAddModal(true)}>
                <UserPlus className="w-4 h-4" />
                Add Recipient
              </Button>
            )}
            {isFinalized && (
              <Link to="/view-recipients">
                <Button variant="outline" className="gap-2">
                  View Full Details
                </Button>
              </Link>
            )}
          </motion.div>

          {/* Recipients List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4 mb-8"
          >
            {recipients.map((recipient) => {
              const recipientHasAllocations = hasAllocations(recipient.id);
              return (
              <div key={recipient.id} className={`card-elevated ${recipientHasAllocations ? "opacity-75" : ""}`}>
                <div className="flex items-start gap-4">
                  {recipient.photo_url ? (
                    <img
                      src={getPhotoUrl(recipient.photo_url) || ""}
                      alt={recipient.full_name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-gold/20"
                      onError={(e) => {
                        // Fallback to initials if image fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        target.nextElementSibling?.classList.remove("hidden");
                      }}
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
                      {recipient.is_verified && (
                        <span className="px-2 py-0.5 rounded-full bg-sage text-xs font-medium text-foreground flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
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
                  <div className="flex items-center gap-2">
                    {!recipient.is_verified && isCreatingWill && !recipientHasAllocations && (
                      <Button variant="outline" size="sm">
                        Send Invite
                      </Button>
                    )}
                    {isCreatingWill && !recipientHasAllocations && (
                      <>
                        <button className="p-2 hover:bg-secondary rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button 
                          className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                          onClick={() => handleDeleteRecipient(recipient.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </>
                    )}
                    {(isFinalized || (recipientHasAllocations && !isCreatingWill)) && (
                      <span className="text-xs text-muted-foreground">
                        {recipientHasAllocations && !isCreatingWill ? "Read-Only (Has Allocations)" : "View Only"}
                      </span>
                    )}
                  </div>
                </div>
                {recipientHasAllocations && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      This recipient has asset allocations and cannot be modified
                    </p>
                  </div>
                )}
                
                {/* Asset Assignment Section */}
                {isCreatingWill && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-gold" />
                        Assigned Assets
                      </h4>
                      {isCreatingWill && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAssignModal(recipient.id)}
                          className="gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          Assign Asset
                        </Button>
                      )}
                    </div>
                    
                    {/* Show assigned assets */}
                    {getRecipientAssets(recipient.id).length > 0 ? (
                      <div className="space-y-2">
                        {getRecipientAssets(recipient.id).map((allocation) => (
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
                              {isCreatingWill && (
                                <button
                                  onClick={() => handleRemoveAllocation(allocation.id)}
                                  className="p-1 hover:bg-destructive/10 rounded transition-colors"
                                >
                                  <Trash2 className="w-3 h-3 text-destructive" />
                                </button>
                              )}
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
                )}
              </div>
            )})}

            {recipients.length === 0 && (
              <div className="card-elevated text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">No recipients yet</h3>
                <p className="text-muted-foreground mb-4">Add the people who will receive your legacy.</p>
                {isCreatingWill && (
                  <Button variant="gold" onClick={() => setShowAddModal(true)} className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Add Your First Recipient
                  </Button>
                )}
                {isFinalized && (
                  <Link to="/view-recipients">
                    <Button variant="outline" className="gap-2">
                      View Recipients
                    </Button>
                  </Link>
                )}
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
              {isCreatingWill ? (
                <Link to="/review">
                  <Button variant="gold" className="gap-2">
                    Continue to Review
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : isFinalized ? (
                <Link to="/view-recipients">
                  <Button variant="outline" className="gap-2">
                    View Finalized Will
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : null}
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
            onClick={() => setShowAddModal(false)}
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
                <button onClick={() => { setShowAddModal(false); clearPhotoSelection(); }} className="p-2 hover:bg-secondary rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Photo Upload Section */}
                <div className="flex flex-col items-center mb-4">
                  <label className="block text-sm font-medium text-foreground mb-3 w-full">
                    Profile Photo (Optional)
                  </label>
                  <div className="relative">
                    {photoPreview ? (
                      <div className="relative">
                        <img
                          src={photoPreview}
                          alt="Preview"
                          className="w-24 h-24 rounded-full object-cover border-4 border-gold/30 shadow-lg"
                        />
                        <button
                          type="button"
                          onClick={clearPhotoSelection}
                          className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center hover:bg-destructive/90 transition-colors shadow-md"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gold text-primary flex items-center justify-center hover:bg-gold-light transition-colors shadow-md"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-24 h-24 rounded-full bg-gradient-to-br from-secondary to-secondary/50 border-2 border-dashed border-border hover:border-gold/50 flex flex-col items-center justify-center gap-1 transition-all hover:shadow-lg group"
                      >
                        <Camera className="w-8 h-8 text-muted-foreground group-hover:text-gold transition-colors" />
                        <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Add Photo</span>
                      </button>
                    )}
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Click to upload a photo (max 5MB)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                  <input
                    type="text"
                    value={newRecipient.full_name}
                    onChange={(e) => setNewRecipient({ ...newRecipient, full_name: e.target.value })}
                    placeholder="e.g., John Smith"
                    className="input-elevated"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={newRecipient.email}
                    onChange={(e) => setNewRecipient({ ...newRecipient, email: e.target.value })}
                    placeholder="e.g., john@email.com"
                    className="input-elevated"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Phone (Optional)</label>
                  <input
                    type="tel"
                    value={newRecipient.phone}
                    onChange={(e) => setNewRecipient({ ...newRecipient, phone: e.target.value })}
                    placeholder="e.g., +1 555-0123"
                    className="input-elevated"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Relationship</label>
                  <div className="flex flex-wrap gap-2">
                    {relationships.map((rel) => (
                      <button
                        key={rel}
                        onClick={() => setNewRecipient({ ...newRecipient, relationship: rel })}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                          newRecipient.relationship === rel
                            ? "bg-gold text-primary"
                            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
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

export default Recipients;
