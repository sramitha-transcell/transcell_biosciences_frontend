import { useEffect, useState, Suspense } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, PhoneOff, ArrowLeft, Bot, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getScellcareLead, updateScellcareLead, initiateAICall, updateAICallingMode } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { ScellcareLead } from "@/services/types";
import { toast } from "sonner";

export default function CallLead() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const lead = useSelector((s: RootState) => s.scellcare.selected) as ScellcareLead | null;
  const loading = useSelector((s: RootState) => s.scellcare.loading);
  const [callState, setCallState] = useState<"idle" | "connecting" | "in_call">("idle");
  const [isAICalling, setIsAICalling] = useState(false);
  const [VoiceReady, setVoiceReady] = useState<null | React.ComponentType>(null);

  useEffect(() => {
    if (!id) return;
    dispatch(getScellcareLead(id)).catch(() => {
      toast.error("Failed to load lead");
      navigate("/scellcare");
    });
    // Try to dynamically load the Voice component and its deps at runtime.
    (async () => {
      try {
        const mod: any = await import("@/Voice/ScellcareVoice.tsx");
        if (mod && mod.default) setVoiceReady(() => mod.default);
      } catch (_) {
        setVoiceReady(null);
      }
    })();
  }, [id, dispatch, navigate]);

  const handleStartCall = async () => {
    setCallState("connecting");
    // Here we would integrate the Voice components. For now, simulate connect.
    setTimeout(() => setCallState("in_call"), 800);
  };

  const handleStartAICall = async () => {
    if (!id || !lead?.mobile_number) {
      toast.error("Missing lead details for AI call");
      return;
    }
    
    setIsAICalling(true);
    try {
      // First update the calling mode to AI so backend accepts it
      await dispatch(updateAICallingMode({ lead_id: id, calling_mode: "ai" }) as any);
      
      // Then initiate the call
      await dispatch(initiateAICall({ lead_id: id, to_number: lead.mobile_number }) as any);
      
      toast.success("AI Call initiated successfully");
    } catch (e: any) {
      toast.error(e?.message || "Failed to initiate AI call");
    } finally {
      setIsAICalling(false);
    }
  };

  const handleEndCall = async () => {
    setCallState("idle");
    if (!id) return;
    try {
      await dispatch(updateScellcareLead(id, { status: "Telecalling & Sales" }) as any);
      toast.success("Call ended. Lead status updated");
      navigate(`/scellcare/workflow/${id}`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update lead after call");
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      <div className="text-sm text-muted-foreground">
        <Link to="/scellcare" className="hover:text-foreground">ScellCare</Link> &gt; <span className="text-foreground font-medium">Call Lead</span>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Call Lead</h1>
          <p className="text-sm text-muted-foreground mt-1">Lead ID: {id}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lead Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading || !lead ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Mother Name</p>
                <p className="font-medium">{lead.mother_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mobile</p>
                <p className="font-medium">{lead.mobile_number ? `+91 ${lead.mobile_number}` : "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{lead.email || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant="outline">{lead.status || "New"}</Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Call Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-end mb-4 border-b pb-4">
            <Button 
              onClick={handleStartAICall} 
              disabled={isAICalling} 
              variant="outline" 
              className="border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              {isAICalling ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Bot className="h-4 w-4 mr-2" />}
              {isAICalling ? "Initiating..." : "Start AI Call"}
            </Button>
          </div>
          {VoiceReady ? (
            <Suspense fallback={<div className="text-sm text-muted-foreground">Loading voice interface…</div>}>
              {/* Voice component manages its own connect flow using route :id */}
              <VoiceReady />
            </Suspense>
          ) : (
            <div className="flex items-center gap-3">
              <Button onClick={handleStartCall} disabled={callState !== "idle"}>
                <Phone className="h-4 w-4 mr-2" /> Start Call
              </Button>
              <Button variant="destructive" onClick={handleEndCall} disabled={callState !== "in_call"}>
                <PhoneOff className="h-4 w-4 mr-2" /> End Call
              </Button>
              <span className="text-sm text-muted-foreground">State: {callState}</span>
              <div className="text-xs text-muted-foreground">
                Voice UI not available; showing basic controls.
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



