import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Plus,
  FileText,
  Mic,
  Video,
  MessageSquare,
  FolderOpen,
  Users,
  Shield,
  ChevronRight,
  Clock,
  Loader2,
  BarChart3,
  PieChart,
  TrendingUp,
  MoreVertical,
  Trash2,
  Settings,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

interface Will {
  id: string;
  title: string;
  status: string;
  type: string;
  updated_at: string;
}

interface Asset {
  id: string;
  name: string;
  category: string;
  estimated_value: number | null;
  currency: string | null;
}

interface Recipient {
  id: string;
  full_name: string;
  relationship: string | null;
  photo_url: string | null;
}

interface AssetAllocation {
  id: string;
  asset_id: string;
  recipient_id: string;
  allocation_percentage: number;
  asset?: Asset;
  recipient?: Recipient;
}

interface RecipientWithAllocations {
  recipient: Recipient;
  allocations: {
    asset: Asset;
    percentage: number;
    value: number;
  }[];
  totalValue: number;
}

interface WillStatusStats {
  draft: number;
  in_progress: number;
  review: number;
  completed: number;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [wills, setWills] = useState<Will[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [allocations, setAllocations] = useState<AssetAllocation[]>([]);
  const [assetCount, setAssetCount] = useState(0);
  const [recipientCount, setRecipientCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [deletingWillId, setDeletingWillId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openMenuId && menuRefs.current[openMenuId]) {
        if (!menuRefs.current[openMenuId]?.contains(event.target as Node)) {
          setOpenMenuId(null);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenuId]);

  const fetchData = async () => {
    try {
      const [willsRes, assetsRes, recipientsRes, allocationsRes] = await Promise.all([
        supabase.from("wills").select("*").order("updated_at", { ascending: false }),
        supabase.from("assets").select("*"),
        supabase.from("recipients").select("*"),
        supabase.from("asset_allocations").select("*"),
      ]);

      // Debug logs
      console.log("Dashboard Data Loaded:", {
        wills: willsRes.data?.length || 0,
        assets: assetsRes.data?.length || 0,
        recipients: recipientsRes.data?.length || 0,
        allocations: allocationsRes.data?.length || 0,
        recipientsError: recipientsRes.error,
      });

      if (willsRes.error) console.error("Wills error:", willsRes.error);
      if (assetsRes.error) console.error("Assets error:", assetsRes.error);
      if (recipientsRes.error) console.error("Recipients error:", recipientsRes.error);
      if (allocationsRes.error) console.error("Allocations error:", allocationsRes.error);

      // Set wills
      if (willsRes.data) {
        setWills(willsRes.data);
      }
      
      // Set assets
      if (assetsRes.data) {
        setAssets(assetsRes.data);
        setAssetCount(assetsRes.data.length);
      }
      
      // Set recipients
      if (recipientsRes.data) {
        setRecipients(recipientsRes.data);
        setRecipientCount(recipientsRes.data.length);
        console.log("Recipients set:", recipientsRes.data);
      }
      
      // Set allocations
      if (allocationsRes.data) {
        setAllocations(allocationsRes.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Build recipient-asset allocation data - show ALL recipients
  const recipientAllocations: RecipientWithAllocations[] = recipients.map(recipient => {
    const recipientAllocs = allocations.filter(a => a.recipient_id === recipient.id);
    const allocsWithAssets = recipientAllocs.map(alloc => {
      const asset = assets.find(a => a.id === alloc.asset_id);
      const assetValue = asset?.estimated_value || 0;
      const allocatedValue = (assetValue * alloc.allocation_percentage) / 100;
      return {
        asset: asset!,
        percentage: alloc.allocation_percentage,
        value: allocatedValue,
      };
    }).filter(a => a.asset);

    const totalValue = allocsWithAssets.reduce((sum, a) => sum + a.value, 0);

    return {
      recipient,
      allocations: allocsWithAssets,
      totalValue,
    };
  }).sort((a, b) => b.totalValue - a.totalValue); // Show all recipients, sorted by value

  // Calculate total allocated value
  const totalAllocatedValue = recipientAllocations.reduce((sum, r) => sum + r.totalValue, 0);

  // Calculate will completion statistics
  const willStatusStats: WillStatusStats = wills.reduce(
    (acc, will) => {
      const status = will.status as keyof WillStatusStats;
      if (status in acc) {
        acc[status]++;
      }
      return acc;
    },
    { draft: 0, in_progress: 0, review: 0, completed: 0 }
  );

  const totalWills = wills.length;
  const completedWills = willStatusStats.completed;
  const completionPercentage = totalWills > 0 ? Math.round((completedWills / totalWills) * 100) : 0;

  // Prepare will status data for chart
  const willStatusData = [
    { name: "Draft", value: willStatusStats.draft, fill: "#94a3b8" },
    { name: "In Progress", value: willStatusStats.in_progress, fill: "#fbbf24" },
    { name: "Under Review", value: willStatusStats.review, fill: "#3b82f6" },
    { name: "Completed", value: willStatusStats.completed, fill: "#10b981" },
  ].filter(item => item.value > 0);

  // Calculate asset distribution by category
  const assetCategoryData = assets.reduce((acc, asset) => {
    const category = asset.category || "other";
    const existing = acc.find(item => item.name === category);
    if (existing) {
      existing.count++;
      existing.value += asset.estimated_value || 0;
    } else {
      acc.push({
        name: category.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase()),
        count: 1,
        value: asset.estimated_value || 0,
        fill: getCategoryColor(category),
      });
    }
    return acc;
  }, [] as Array<{ name: string; count: number; value: number; fill: string }>);

  function getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      property: "#8b5cf6",
      investment: "#06b6d4",
      bank_account: "#10b981",
      vehicle: "#f59e0b",
      jewelry: "#ec4899",
      digital_asset: "#6366f1",
      insurance: "#14b8a6",
      business: "#f97316",
      other: "#64748b",
    };
    return colors[category] || "#64748b";
  }

  // Colors for recipients in the bar chart
  const recipientColors = [
    "#D4AF37", // gold
    "#1e3a5f", // navy
    "#8b5cf6", // purple
    "#06b6d4", // cyan
    "#10b981", // emerald
    "#f59e0b", // amber
    "#ec4899", // pink
    "#f97316", // orange
    "#6366f1", // indigo
    "#14b8a6", // teal
  ];

  const chartConfig = {
    count: {
      label: "Count",
    },
    value: {
      label: "Value",
    },
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "draft": return "Draft";
      case "in_progress": return "In Progress";
      case "review": return "Under Review";
      case "completed": return "Completed";
      default: return status;
    }
  };

  const handleDeleteWill = async (willId: string, willTitle: string) => {
    if (!user) return;
    
    // Confirm deletion
    if (!confirm(`Are you sure you want to delete "${willTitle}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingWillId(willId);
    try {
      const { error } = await supabase
        .from("wills")
        .delete()
        .eq("id", willId)
        .eq("user_id", user.id);

      if (error) throw error;

      setWills(wills.filter((w) => w.id !== willId));
      toast.success("Will deleted successfully");
      setOpenMenuId(null);
    } catch (error) {
      console.error("Error deleting will:", error);
      toast.error("Failed to delete will");
    } finally {
      setDeletingWillId(null);
    }
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const updated = new Date(date);
    const diff = now.getTime() - updated.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return "Just now";
  };

  const quickActions = [
    { icon: Mic, label: "Record Audio", href: "/create/audio", color: "from-gold to-gold-light" },
    { icon: Video, label: "Record Video", href: "/create/video", color: "from-navy to-navy-light" },
    { icon: MessageSquare, label: "Chat Will", href: "/create/chat", color: "from-sage-dark to-sage" },
    { icon: FolderOpen, label: "Manage Assets", href: "/view-recipients", color: "from-gold to-gold-light" },
  ];

  const userName = user?.user_metadata?.full_name?.split(" ")[0] || "there";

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
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="heading-section text-foreground mb-2">Welcome back, {userName}</h1>
            <p className="text-muted-foreground">Manage your digital legacy with confidence.</p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            {/* Total Assets */}
            <Link to="/view-recipients">
              <div className="card-elevated text-center hover:border-gold/50 transition-colors cursor-pointer">
                <FolderOpen className="w-6 h-6 text-gold mx-auto mb-2" />
                <p className="font-serif text-2xl font-semibold text-foreground">{assets.length}</p>
                <p className="text-sm text-muted-foreground">Total Assets</p>
              </div>
            </Link>
            
            {/* Recipients */}
            <Link to="/recipients">
              <div className="card-elevated text-center hover:border-gold/50 transition-colors cursor-pointer">
                <Users className="w-6 h-6 text-gold mx-auto mb-2" />
                <p className="font-serif text-2xl font-semibold text-foreground">{recipients.length}</p>
                <p className="text-sm text-muted-foreground">Recipients</p>
              </div>
            </Link>
            
            {/* Active Wills */}
            <Link to="/create">
              <div className="card-elevated text-center hover:border-gold/50 transition-colors cursor-pointer">
                <FileText className="w-6 h-6 text-gold mx-auto mb-2" />
                <p className="font-serif text-2xl font-semibold text-foreground">{wills.length}</p>
                <p className="text-sm text-muted-foreground">Active Wills</p>
              </div>
            </Link>
            
            {/* Total Allocated */}
            <div className="card-elevated text-center">
              <Shield className="w-6 h-6 text-gold mx-auto mb-2" />
              <p className="font-serif text-2xl font-semibold text-foreground">${totalAllocatedValue.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Allocated</p>
            </div>
          </motion.div>

          {/* Recipients Overview Section */}
          {recipients.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-8"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-foreground flex items-center gap-2">
                  <Users className="w-5 h-5 text-gold" />
                  Your Recipients
                </h2>
                <Link to="/view-recipients">
                  <Button variant="outline" size="sm" className="gap-1">
                    View All
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipientAllocations.slice(0, 6).map((item, index) => (
                  <div 
                    key={item.recipient.id} 
                    className="card-elevated flex items-center gap-4 hover:border-gold/30 transition-colors"
                  >
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0"
                      style={{ backgroundColor: recipientColors[index % recipientColors.length] }}
                    >
                      {item.recipient.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{item.recipient.full_name}</h3>
                      <div className="flex items-center gap-2">
                        {item.recipient.relationship && (
                          <span className="text-xs text-muted-foreground">{item.recipient.relationship}</span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          • {item.allocations.length} asset{item.allocations.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-gold">${item.totalValue.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
              {recipients.length > 6 && (
                <div className="text-center mt-4">
                  <Link to="/view-recipients">
                    <Button variant="ghost" size="sm" className="text-gold">
                      View all {recipients.length} recipients
                    </Button>
                  </Link>
                </div>
              )}
            </motion.div>
          )}

          {/* Analytics Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-gold" />
              <h2 className="font-serif text-xl font-semibold text-foreground">Analytics</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Will Completion Progress */}
              <Card className="card-elevated">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-gold" />
                        Will Completion Progress
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {completedWills} of {totalWills} wills completed
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-foreground">{completionPercentage}%</div>
                      <div className="text-sm text-muted-foreground">Completion Rate</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Progress 
                      value={completionPercentage} 
                      className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-gold [&>div]:to-gold-light" 
                    />
                    <div className="space-y-3">
                      {willStatusData.length > 0 ? (
                        <ChartContainer config={chartConfig} className="h-[200px]">
                          <RechartsPieChart>
                            <Pie
                              data={willStatusData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={70}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {willStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                            </Pie>
                            <ChartTooltip content={<ChartTooltipContent />} />
                          </RechartsPieChart>
                        </ChartContainer>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No will data available</p>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {willStatusData.map((item) => (
                        <div key={item.name} className="flex items-center gap-2 text-sm">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          <span className="text-muted-foreground">{item.name}:</span>
                          <span className="font-semibold text-foreground">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Asset Distribution by Category */}
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-gold" />
                    Asset Distribution by Category
                  </CardTitle>
                  <CardDescription>
                    {assetCount} total assets across {assetCategoryData.length} categories
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {assetCategoryData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[200px]">
                      <RechartsPieChart>
                        <Pie
                          data={assetCategoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={70}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {assetCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </RechartsPieChart>
                    </ChartContainer>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No assets available</p>
                    </div>
                  )}
                  <div className="mt-4 space-y-2">
                    {assetCategoryData.slice(0, 4).map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-foreground">{item.count}</span>
                          {item.value > 0 && (
                            <span className="text-muted-foreground text-xs">
                              ${item.value.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recipient Asset Value Bar Chart */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-gold" />
                  Asset Value by Recipient
                </CardTitle>
                <CardDescription>
                  {recipients.length > 0 
                    ? `${recipients.length} recipient${recipients.length > 1 ? 's' : ''} • Total allocated: $${totalAllocatedValue.toLocaleString()}`
                    : "No recipients added yet"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recipients.length > 0 ? (
                  <>
                    <ChartContainer config={chartConfig} className="h-[300px]">
                      <BarChart 
                        data={recipientAllocations.map((r, index) => ({
                          name: r.recipient.full_name,
                          value: r.totalValue,
                          assets: r.allocations.length,
                          fill: recipientColors[index % recipientColors.length],
                        }))}
                        layout="vertical"
                        margin={{ left: 10, right: 30 }}
                      >
                        <XAxis 
                          type="number"
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => value >= 1000 ? `$${(value / 1000).toFixed(0)}k` : `$${value}`}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tickLine={false}
                          axisLine={false}
                          width={120}
                          tick={{ fontSize: 12 }}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                          formatter={(value: number, name: string, props?: { payload?: { assets?: number } }) => [
                            `$${value.toLocaleString()}`,
                            `Allocated Value (${props?.payload?.assets || 0} asset${(props?.payload?.assets || 0) !== 1 ? 's' : ''})`
                          ]}
                        />
                        <Bar 
                          dataKey="value" 
                          radius={[0, 8, 8, 0]}
                          fill="#D4AF37"
                        >
                          {recipientAllocations.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={recipientColors[index % recipientColors.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ChartContainer>
                    
                    {/* Legend with recipient details */}
                    <div className="mt-6 space-y-3">
                      {recipientAllocations.map((item, index) => (
                        <div key={item.recipient.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{ backgroundColor: recipientColors[index % recipientColors.length] }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">{item.recipient.full_name}</span>
                              {item.recipient.relationship && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                                  {item.recipient.relationship}
                                </span>
                              )}
                            </div>
                            {item.allocations.length > 0 ? (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {item.allocations.map(a => a.asset.name).join(', ')}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground/60 mt-0.5 italic">
                                No assets assigned yet
                              </p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className="font-bold text-foreground text-lg">
                              ${item.totalValue.toLocaleString()}
                            </span>
                            <p className="text-xs text-muted-foreground">
                              {item.allocations.length} asset{item.allocations.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">
                      Add recipients to see asset distribution
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action) => (
                <Link key={action.label} to={action.href}>
                  <div className="card-interactive flex flex-col items-center py-6 group">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                      <action.icon className="w-7 h-7 text-primary-foreground" />
                    </div>
                    <span className="font-medium text-foreground">{action.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* My Wills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold text-foreground">My Wills</h2>
              <Link to="/create">
                <Button variant="gold" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Will
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {wills.map((will) => (
                <div key={will.id} className="card-interactive flex items-center gap-4 relative">
                  <Link to={`/will/${will.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground truncate">{will.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          will.status === "in_progress" || will.status === "completed"
                            ? "bg-gold/20 text-gold" 
                            : "bg-secondary text-muted-foreground"
                        }`}>
                          {getStatusLabel(will.status)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="capitalize">{will.type} will</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {getTimeAgo(will.updated_at)}
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>

                  {/* Manage Menu */}
                  <div className="relative" ref={(el) => (menuRefs.current[will.id] = el)}>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === will.id ? null : will.id);
                      }}
                      className="p-2 hover:bg-secondary rounded-lg transition-colors"
                      disabled={deletingWillId === will.id}
                    >
                      {deletingWillId === will.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      ) : (
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>

                    <AnimatePresence>
                      {openMenuId === will.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 w-48 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden"
                        >
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteWill(will.id, will.title);
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
                            disabled={deletingWillId === will.id}
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete Will
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ))}

              {/* Empty State */}
              {wills.length === 0 && (
                <div className="card-elevated text-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-serif text-xl font-semibold text-foreground mb-2">No wills yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first digital will to get started.</p>
                  <Link to="/create">
                    <Button variant="gold" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Create Your First Will
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
