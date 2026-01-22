import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Users,
  CheckCircle,
  Eye,
  Lock,
  Loader2,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Recipient {
  id: string;
  full_name: string;
  email: string | null;
  relationship: string | null;
  photo_url: string | null;
  is_verified: boolean;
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

const ViewRecipients = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [willStatus, setWillStatus] = useState<string>("");

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [recipientsRes, assetsRes, allocationsRes, willRes] = await Promise.all([
        supabase.from("recipients").select("*").order("full_name"),
        supabase.from("assets").select("*"),
        supabase.from("asset_allocations").select("*"),
        supabase.from("wills").select("status").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
      ]);

      if (recipientsRes.error) throw recipientsRes.error;
      if (assetsRes.error) throw assetsRes.error;
      if (allocationsRes.error) throw allocationsRes.error;

      setRecipients(recipientsRes.data || []);
      setAssets(assetsRes.data || []);
      setAllocations(allocationsRes.data || []);
      setWillStatus(willRes.data?.status || "");
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPhotoUrl = (photoUrl: string | null) => {
    if (!photoUrl) return null;
    if (photoUrl.startsWith("http")) return photoUrl;
    const { data } = supabase.storage.from("recipient-photos").getPublicUrl(photoUrl);
    return data.publicUrl;
  };

  const getRecipientAssets = (recipientId: string) => {
    const recipientAllocations = allocations.filter(a => a.recipient_id === recipientId);
    return recipientAllocations.map(allocation => {
      const asset = assets.find(a => a.id === allocation.asset_id);
      return {
        asset,
        percentage: allocation.allocation_percentage,
        value: asset ? ((asset.estimated_value || 0) * allocation.allocation_percentage) / 100 : 0,
      };
    }).filter(item => item.asset);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  };

  const isFinalized = willStatus === "completed";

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
        <div className="container mx-auto max-w-6xl">
          {/* Back Button */}
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center mx-auto mb-4 shadow-gold">
              <Eye className="w-8 h-8 text-primary" />
            </div>
            <h1 className="heading-section text-foreground mb-2">View Your Recipients</h1>
            <p className="text-muted-foreground">
              {isFinalized 
                ? "Your will has been finalized. This is a read-only view of your recipients."
                : "Review all recipients who will receive your assets."}
            </p>
            {isFinalized && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage/30 border border-sage text-sm">
                <Lock className="w-4 h-4 text-sage-dark" />
                <span className="text-foreground">Will Finalized - View Only</span>
              </div>
            )}
          </motion.div>

          {/* Recipients List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {recipients.length > 0 ? (
              recipients.map((recipient, index) => {
                const recipientAssets = getRecipientAssets(recipient.id);
                const totalValue = recipientAssets.reduce((sum, item) => sum + item.value, 0);

                return (
                  <div key={recipient.id} className="card-elevated">
                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-6">
                        {/* Recipient Photo/Avatar */}
                        {recipient.photo_url ? (
                          <img
                            src={getPhotoUrl(recipient.photo_url) || ""}
                            alt={recipient.full_name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-gold/20"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-navy to-navy-light flex items-center justify-center text-primary-foreground text-2xl font-semibold">
                            {recipient.full_name.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-serif text-xl font-semibold text-foreground">
                              {recipient.full_name}
                            </h3>
                            {recipient.is_verified && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-sage/20 text-sage-dark text-xs font-medium">
                                <CheckCircle className="w-3 h-3" />
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="space-y-1">
                            {recipient.relationship && (
                              <p className="text-sm text-muted-foreground">
                                <span className="font-medium">Relationship:</span> {recipient.relationship}
                              </p>
                            )}
                            {recipient.email && (
                              <p className="text-sm text-muted-foreground">
                                <span className="font-medium">Email:</span> {recipient.email}
                              </p>
                            )}
                            <p className="text-sm font-semibold text-gold">
                              Total Allocated: {formatCurrency(totalValue)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Allocated Assets */}
                      {recipientAssets.length > 0 ? (
                        <div className="border-t border-border pt-4">
                          <h4 className="text-sm font-semibold text-foreground mb-3">
                            Allocated Assets ({recipientAssets.length})
                          </h4>
                          <div className="space-y-2">
                            {recipientAssets.map((item) => (
                              <div
                                key={item.asset?.id}
                                className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg"
                              >
                                <div>
                                  <p className="font-medium text-foreground">{item.asset?.name}</p>
                                  <p className="text-xs text-muted-foreground capitalize">
                                    {item.asset?.category?.replace("_", " ")}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-foreground">
                                    {item.percentage}%
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatCurrency(item.value)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="border-t border-border pt-4">
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No assets allocated to this recipient yet.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="card-elevated text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                  No Recipients Yet
                </h3>
                <p className="text-muted-foreground mb-4">
                  You haven't added any recipients to your will.
                </p>
                {!isFinalized && (
                  <Link to="/recipients">
                    <Button variant="gold" className="gap-2">
                      Add Recipients
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </motion.div>

          {/* Summary Card */}
          {recipients.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-8 card-elevated bg-gradient-to-br from-gold/10 to-gold/5 border-gold/20"
            >
              <div className="p-6">
                <h3 className="font-serif text-lg font-semibold text-foreground mb-4">
                  Summary
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Recipients</p>
                    <p className="text-2xl font-bold text-foreground">{recipients.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Verified Recipients</p>
                    <p className="text-2xl font-bold text-foreground">
                      {recipients.filter(r => r.is_verified).length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Allocated Value</p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(
                        recipients.reduce((sum, r) => {
                          const assets = getRecipientAssets(r.id);
                          return sum + assets.reduce((s, item) => s + item.value, 0);
                        }, 0)
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Navigation - Only Back to Dashboard */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex justify-center"
          >
            <Link to="/dashboard">
              <Button variant="outline" size="lg" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ViewRecipients;
