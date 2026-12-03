import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  LiveKitRoom,
  useVoiceAssistant,
  BarVisualizer,
  RoomAudioRenderer,
  VoiceAssistantControlBar,
  useRoomContext,
  useRemoteParticipants,
} from "@livekit/components-react";
import { Button } from "@/components/ui/button";
import { Loader2, X as CloseIcon } from "lucide-react";
import "@livekit/components-styles";
import "./styles.css";
import { useDispatch, useSelector } from "react-redux";
import { getLivekitToken, endExotelCall, getScellcareLead } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { ScellcareLead } from "@/services/types";
import { toast } from "sonner";

type TokenResponse = { url: string; accessToken: string };

// Token creation now uses Redux thunk

export default function ScellcareVoice() {
  const { id } = useParams();
  const [connectionDetails, setConnectionDetails] = useState<TokenResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [agentState, setAgentState] = useState("disconnected");
  const dispatch = useDispatch<AppDispatch>();
  const selectedLead = useSelector((state: RootState) => state.scellcare.selected) as ScellcareLead | null;

  const { leadId, mobileNumber } = useMemo(() => {
    const resolvedLeadId =
      selectedLead?.id ??
      (id && !Number.isNaN(Number(id)) ? Number(id) : id);
    return {
      leadId: resolvedLeadId,
      mobileNumber: selectedLead?.mobile_number,
    };
  }, [selectedLead, id]);

  const onConnect = useCallback(async () => {
    if (!leadId) {
      toast.error("Unable to determine lead ID for the call.");
      return;
    }
    if (!mobileNumber) {
      toast.error("Lead mobile number is missing.");
      return;
    }
    try {
      setIsLoading(true);
      const token = await (dispatch(getLivekitToken({ lead_id: leadId, mobile_number: mobileNumber })) as any);
      console.log("Token received:", token);
      if (!token?.url || !token?.accessToken) {
        throw new Error("Invalid token response: missing url or accessToken");
      }
      setConnectionDetails(token);
      console.log("Connection details set:", token);
    } catch (e) {
      console.error("Failed to get LiveKit token", e);
      toast.error((e as Error)?.message || "Failed to initiate voice call.");
      setIsLoading(false);
    }
  }, [leadId, mobileNumber, dispatch]);
  
  useEffect(() => {
    console.log("Connection Details:", connectionDetails);
    console.log("Agent State:", agentState);
  }, [connectionDetails, agentState]);

  const handleDisconnect = useCallback(() => {
    setConnectionDetails(undefined);
    setIsLoading(false);
  }, []);

  return (
    <div className="w-full">
      <LiveKitRoom
        token={connectionDetails?.accessToken}
        serverUrl={connectionDetails?.url}
        connect={connectionDetails !== undefined}
        audio={true}
        video={false}
        onMediaDeviceFailure={onDeviceFailure}
        onDisconnected={handleDisconnect}
        className="items-center justify-center flex flex-col gap-3 w-full"
      >
        <VoiceVisualizer onStateChange={setAgentState} />
        <Controls 
          onConnect={onConnect} 
          state={agentState} 
          loading={isLoading}
          hasConnection={!!connectionDetails}
          leadId={leadId}
          mobileNumber={mobileNumber}
        />
        <RemoteParticipantMonitor onRemoteDisconnect={handleDisconnect} />
        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
}

function VoiceVisualizer({ onStateChange }: { onStateChange: (s: string) => void }) {
  const { state, audioTrack } = useVoiceAssistant();
  useEffect(() => {
    console.log("VoiceVisualizer - State changed to:", state);
    onStateChange(state);
  }, [state, onStateChange]);
  return (
    <div className="h-[160px] w-full">
      <BarVisualizer state={state} barCount={5} trackRef={audioTrack} className="agent-visualizer" />
    </div>
  );
}

function Controls({ 
  onConnect, 
  state, 
  loading, 
  hasConnection,
  leadId,
  mobileNumber
}: { 
  onConnect: () => void; 
  state: string; 
  loading: boolean;
  hasConnection?: boolean;
  leadId?: number | string;
  mobileNumber?: string;
}) {
  console.log("Controls - Current state:", state, "Loading:", loading, "HasConnection:", hasConnection);
  
  // Show buttons when state is any connected state (speaking, listening, thinking, etc.)
  // OR when we have connection details (fallback in case state doesn't update)
  const isConnected = (state !== "disconnected" && state !== "connecting") || (hasConnection && state !== "disconnected");
  
  return (
    <div className="relative h-[72px] w-full flex items-center justify-center">
      {state === "disconnected" && !hasConnection && (
        <Button onClick={onConnect} disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Obtaining Access…</span>
          ) : (
            "Start Call"
          )}
        </Button>
      )}
      {/* {(state === "connecting" || (loading && hasConnection)) && (
        <div className="flex items-center gap-2 bg-muted rounded-md p-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Connecting to your Lead…
        </div>
      )} */}
      {isConnected && (
        <div className="flex items-center gap-2 bg-muted rounded-md p-2">
          <VoiceAssistantControlBar controls={{ leave: false }} className="p-0" />
          <CustomDisconnectButton leadId={leadId} mobileNumber={mobileNumber} />
        </div>
      )}
    </div>
  );
}

// Component to monitor remote participant disconnection
function RemoteParticipantMonitor({ onRemoteDisconnect }: { onRemoteDisconnect: () => void }) {
  let room;
  let remoteParticipants;
  
  try {
    room = useRoomContext();
    remoteParticipants = useRemoteParticipants();
  } catch (error) {
    // Room context not available yet
    return null;
  }

  useEffect(() => {
    if (!room || room.state !== "connected") return;

    let hasHadRemoteParticipants = remoteParticipants.length > 0;

    const handleParticipantDisconnected = (participant: any) => {
      console.log("Participant disconnected:", participant.identity, "IsLocal:", participant.isLocal);
      // Only handle remote participant disconnection (not local)
      if (!participant.isLocal) {
        console.log("End user ended the call. Disconnecting local participant...");
        toast.info("Call ended by the Lead");
        // Disconnect the local participant
        setTimeout(() => {
          if (room && room.state === "connected") {
            room.disconnect();
          }
          onRemoteDisconnect();
        }, 500);
      }
    };

    // Listen for participant disconnection events
    room.on("participantDisconnected", handleParticipantDisconnected);

    // Track if we had remote participants
    if (remoteParticipants.length > 0) {
      hasHadRemoteParticipants = true;
    }

    // Monitor if remote participants drop to 0 after having had some
    const checkInterval = setInterval(() => {
      if (!room || room.state !== "connected") {
        clearInterval(checkInterval);
        return;
      }
      
      const currentRemote = Array.from(room.remoteParticipants.values());
      if (hasHadRemoteParticipants && currentRemote.length === 0) {
        console.log("Call ended - remote participant disconnected");
        toast.info("Call ended by the Lead");
        clearInterval(checkInterval);
        if (room && room.state === "connected") {
          room.disconnect();
        }
        onRemoteDisconnect();
      }
    }, 1000);

    return () => {
      clearInterval(checkInterval);
      room.off("participantDisconnected", handleParticipantDisconnected);
    };
  }, [room, remoteParticipants.length, onRemoteDisconnect]);

  return null;
}

// Custom disconnect button that ends Exotel call and disconnects from LiveKit
function CustomDisconnectButton({ 
  leadId, 
  mobileNumber 
}: { 
  leadId?: number | string; 
  mobileNumber?: string;
}) {
  let room;
  const dispatch = useDispatch<AppDispatch>();
  
  try {
    room = useRoomContext();
  } catch (error) {
    // Room context not available yet
    return null;
  }

  const handleDisconnect = useCallback(async () => {
    if (!room || room.state !== "connected") return;

    try {
      // First, fetch the lead to get the call_sid, then end the Exotel call for the end user
      if (leadId) {
        try {
          // Fetch the lead to get the call_sid
          const leadResponse = await (dispatch(getScellcareLead(leadId) as any) as Promise<any>);
          const lead = leadResponse?.data || leadResponse;
          const callSid = lead?.call_sid;
          
          if (callSid) {
            // End the Exotel call with the call_sid
            await dispatch(endExotelCall(callSid));
            console.log("Exotel call ended successfully");
          } else {
            console.warn("Call SID not found. The call may have already ended or not been initiated.");
            toast.warning("Call SID not found. Disconnecting from your side only.");
          }
        } catch (error) {
          console.error("Failed to end Exotel call:", error);
          // Continue with LiveKit disconnect even if Exotel call end fails
          toast.error("Failed to end call on end user's side, but disconnecting from your side");
        }
      }

      // Then disconnect from LiveKit room
      console.log("Disconnecting from room - ending call");
      toast.info("Call ended");
      room.disconnect();
    } catch (error) {
      console.error("Error during disconnect:", error);
      // Still try to disconnect from room
      if (room && room.state === "connected") {
        room.disconnect();
      }
    }
  }, [room, leadId, dispatch]);

  return (
    <Button
      onClick={handleDisconnect}
      variant="ghost"
      size="icon"
      className="flex items-center justify-center h-8 w-8 p-0 hover:bg-muted-foreground/10 rounded"
    >
      <CloseIcon className="h-4 w-4" />
    </Button>
  );
}

function onDeviceFailure(error: unknown) {
  console.error(error);
  alert(
    "Error acquiring microphone permissions. Please grant access and reload the tab"
  );
}