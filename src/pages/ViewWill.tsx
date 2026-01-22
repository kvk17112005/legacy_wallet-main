import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  FileText,
  Mic,
  Video,
  MessageSquare,
  Clock,
  Shield,
  Loader2,
  Calendar,
  Edit,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Will {
  id: string;
  title: string;
  type: "audio" | "video" | "text" | "chat";
  status: string;
  content: string | null;
  audio_url: string | null;
  video_url: string | null;
  transcript: string | null;
  created_at: string;
  updated_at: string;
}

const ViewWill = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [will, setWill] = useState<Will | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (user && id) {
      fetchWill();
    }
  }, [user, id]);

  const fetchWill = async () => {
    if (!id || !user) return;

    try {
      const { data, error } = await supabase
        .from("wills")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

      if (error) throw error;

      if (!data) {
        toast.error("Will not found");
        navigate("/dashboard");
        return;
      }

      setWill(data);

      // Get audio/video URLs from storage if needed
      if (data.audio_url) {
        if (data.audio_url.startsWith("http")) {
          setAudioUrl(data.audio_url);
        } else {
          // Try to get from storage
          const { data: audioData } = supabase.storage
            .from("asset-documents")
            .getPublicUrl(data.audio_url);
          if (audioData?.publicUrl) {
            setAudioUrl(audioData.publicUrl);
          } else {
            // Try alternative bucket
            const { data: altAudioData } = supabase.storage
              .from("recipient-photos")
              .getPublicUrl(data.audio_url.startsWith("audio/") ? data.audio_url : `audio/${data.audio_url}`);
            if (altAudioData?.publicUrl) {
              setAudioUrl(altAudioData.publicUrl);
            }
          }
        }
      }

      if (data.video_url) {
        if (data.video_url.startsWith("http")) {
          setVideoUrl(data.video_url);
        } else {
          // Try to get from storage
          const { data: videoData } = supabase.storage
            .from("asset-documents")
            .getPublicUrl(data.video_url);
          if (videoData?.publicUrl) {
            setVideoUrl(videoData.publicUrl);
          } else {
            // Try alternative bucket
            const { data: altVideoData } = supabase.storage
              .from("recipient-photos")
              .getPublicUrl(data.video_url.startsWith("video/") ? data.video_url : `video/${data.video_url}`);
            if (altVideoData?.publicUrl) {
              setVideoUrl(altVideoData.publicUrl);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching will:", error);
      toast.error("Failed to load will");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getWillIcon = () => {
    if (!will) return FileText;
    switch (will.type) {
      case "video":
        return Video;
      case "chat":
        return MessageSquare;
      case "audio":
        return Mic;
      default:
        return FileText;
    }
  };

  const getWillTypeLabel = () => {
    if (!will) return "Will";
    switch (will.type) {
      case "video":
        return "Video Will";
      case "chat":
        return "Chat-Based Will";
      case "audio":
        return "Audio Will";
      case "text":
        return "Written Will";
      default:
        return "Will";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "in_progress":
        return "bg-gold/20 text-gold";
      case "review":
        return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
      case "draft":
        return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
      default:
        return "bg-secondary text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      case "review":
        return "Under Review";
      case "draft":
        return "Draft";
      default:
        return status;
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

  if (!will) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-12 px-4">
          <div className="container mx-auto max-w-3xl">
            <div className="card-elevated text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="font-serif text-xl font-semibold text-foreground mb-2">Will Not Found</h2>
              <p className="text-muted-foreground mb-4">The will you're looking for doesn't exist or you don't have access to it.</p>
              <Link to="/dashboard">
                <Button variant="gold">Back to Dashboard</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const WillIcon = getWillIcon();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-elevated mb-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
                  <WillIcon className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="heading-section text-foreground">{will.title}</h1>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(will.status)}`}>
                      {getStatusLabel(will.status)}
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-3">{getWillTypeLabel()}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Created {new Date(will.created_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Updated {new Date(will.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Will Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-elevated mb-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-gold" />
              <h2 className="font-serif text-lg font-semibold text-foreground">Will Content</h2>
            </div>

            {/* Audio Will */}
            {will.type === "audio" && audioUrl && (
              <div className="space-y-4">
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Mic className="w-4 h-4 text-gold" />
                    Audio Recording
                  </h3>
                  <audio controls src={audioUrl} className="w-full" />
                </div>
                {will.transcript && (
                  <div className="mt-4">
                    <h3 className="font-semibold text-foreground mb-2">Transcript</h3>
                    <div className="bg-secondary/30 rounded-lg p-4">
                      <p className="text-foreground whitespace-pre-wrap">{will.transcript}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Video Will */}
            {will.type === "video" && videoUrl && (
              <div className="space-y-4">
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Video className="w-4 h-4 text-gold" />
                    Video Recording
                  </h3>
                  <video controls src={videoUrl} className="w-full rounded-lg" />
                </div>
                {will.transcript && (
                  <div className="mt-4">
                    <h3 className="font-semibold text-foreground mb-2">Transcript</h3>
                    <div className="bg-secondary/30 rounded-lg p-4">
                      <p className="text-foreground whitespace-pre-wrap">{will.transcript}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Chat Will */}
            {will.type === "chat" && (
              <div className="space-y-4">
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-gold" />
                    Conversation Transcript
                  </h3>
                  {will.transcript ? (
                    <div className="bg-background rounded-lg p-4 max-h-96 overflow-y-auto">
                      <pre className="text-sm text-foreground whitespace-pre-wrap font-sans">{will.transcript}</pre>
                    </div>
                  ) : will.content ? (
                    <div className="bg-background rounded-lg p-4 max-h-96 overflow-y-auto">
                      <pre className="text-sm text-foreground whitespace-pre-wrap font-sans">{will.content}</pre>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No transcript available</p>
                  )}
                </div>
              </div>
            )}

            {/* Text Will */}
            {will.type === "text" && (
              <div className="space-y-4">
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gold" />
                    Written Content
                  </h3>
                  {will.content ? (
                    <div className="bg-background rounded-lg p-4 max-h-96 overflow-y-auto">
                      <p className="text-foreground whitespace-pre-wrap">{will.content}</p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No content available</p>
                  )}
                </div>
              </div>
            )}

            {/* No content available */}
            {will.type === "audio" && !audioUrl && !will.transcript && (
              <p className="text-muted-foreground text-center py-8">No audio recording or transcript available</p>
            )}
            {will.type === "video" && !videoUrl && !will.transcript && (
              <p className="text-muted-foreground text-center py-8">No video recording or transcript available</p>
            )}
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between"
          >
            <Link to="/dashboard">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </Link>
            {will.status !== "completed" && (
              <div className="flex items-center gap-4">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Secure & Encrypted
                </p>
                <Link to="/review">
                  <Button variant="gold" className="gap-2">
                    <Edit className="w-4 h-4" />
                    Continue Editing
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ViewWill;
