import { AnimatePresence, motion } from "framer-motion";
import {
  LiveKitRoom,
  useVoiceAssistant,
  BarVisualizer,
  RoomAudioRenderer,
  VoiceAssistantControlBar,
  DisconnectButton,
} from "@livekit/components-react";
import { useCallback, useEffect, useState } from "react";
import { NoAgentNotification } from "./NoAgentNotification";
import { X as CloseIcon, Loader2 } from "lucide-react";
// import { useKrispNoiseFilter } from "@livekit/components-react/krisp";
import { AgentService } from "../../services/api/agent.service";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import "@livekit/components-styles";
import "./styles.css";
import { Button } from "@shared/components/ui/button";
import { GeminiVisualizer } from "./gemini-visualizer";
import { useAtom } from "jotai";
import { walletMinutesAtom } from "../../state/atoms";
import { AlertBox } from "../alert-box";
import { CanTalkToAgent } from "../can-access";
import { useSelector } from "react-redux";

export default function VoiceChat() {
  const [connectionDetails, updateConnectionDetails] = useState(undefined);
  const [agentState, setAgentState] = useState("disconnected");
  const [isLoading, setIsLoading] = useState(false);
  const { id } = useParams();

  const onConnectButtonClicked = useCallback(async () => {
    try {
        setIsLoading(true);
      // Generate room connection details, including:
      //   - A random Room name
      //   - A random Participant name
      //   - An Access Token to permit the participant to join the room
      //   - The URL of the LiveKit server to connect to
      //
      // In real-world application, you would likely allow the user to specify their
      // own participant name, and possibly to choose from existing rooms to join.

      const connectionDetailsData = await AgentService.createLivekitToken(parseInt(id));

      console.log("connectionDetailsData", connectionDetailsData);

      if (connectionDetailsData.success) {
        // console.log("connectionDetailsData.data", connectionDetailsData.data);
        updateConnectionDetails(connectionDetailsData);
      } else {
        toast.error("Failed to create Livekit token");
        }
    } catch (error) {
      console.error('Failed to get connection details:', error);
      toast.error("Failed to get connection details");
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log("Agent State", agentState);
  }, [agentState]);

  return (
    <div
      className="h-full w-full grid content-center"
    >
      <LiveKitRoom
        token={connectionDetails?.accessToken}
        serverUrl={connectionDetails?.url}
        connect={connectionDetails !== undefined}
        audio={true}
        video={false}
        onMediaDeviceFailure={onDeviceFailure}
        onDisconnected={() => {
          updateConnectionDetails(undefined);
        }}
        className="items-center justify-center flex flex-col gap-3 h-full pt-5 max-w-3xl overflow-x-hidden"
      >
        <SimpleVoiceAssistant onStateChange={setAgentState} />
        <ControlBar
          onConnectButtonClicked={onConnectButtonClicked}
          agentState={agentState}
          isLoading={isLoading}
        />
        <RoomAudioRenderer />
        <NoAgentNotification state={agentState} />
      </LiveKitRoom>
    </div>
  );
}

function SimpleVoiceAssistant(props) {
  const { state, audioTrack } = useVoiceAssistant();
  useEffect(() => {
    props.onStateChange(state);
  }, [props, state]);
  return (
    <div className="h-[200px] w-full" data-lk-theme="light">
      <BarVisualizer
        state={state}
        barCount={5}
        trackRef={audioTrack}
        className="agent-visualizer"
        barHeightMax={100}
        barWidth={5}
        barSpacing={5}
      />
      {/* Temporarily commenting out GeminiVisualizer to test BarVisualizer */}
      {/* <GeminiVisualizer agentState={state} agentTrackRef={audioTrack} /> */}    </div>
  );
}

function ControlBar(props) {
  /**
   * Use Krisp background noise reduction when available.
   * Note: This is only available on Scale plan, see {@link https://livekit.io/pricing | LiveKit Pricing} for more details.
   */
//   const krisp = useKrispNoiseFilter();
//   useEffect(() => {
//     krisp.setNoiseFilterEnabled(true);
//   }, []);

  const [myWalletMinutes, setMyWalletMinutes] = useAtom(walletMinutesAtom);
  const {company_data} = useSelector((state) => state.data);
  const [canTalkToAgent, setCanTalkToAgent] = useState(null);

  useEffect(() => {
    const { can_talk, message } = CanTalkToAgent(company_data, myWalletMinutes, true);
    setCanTalkToAgent({can_talk, message});
  }, [company_data, myWalletMinutes]);

  return (
    <div className="relative h-[100px]  w-full flex items-center justify-center">
      <AnimatePresence>
        <div className="flex flex-col gap-2">
          {props.agentState === "disconnected" && (
          //   <motion.button
          //     initial={{ opacity: 0, top: 0 }}
          //     animate={{ opacity: 1 }}
          //     exit={{ opacity: 0, top: "-10px" }}
          //     transition={{ duration: 1, ease: [0.09, 1.04, 0.245, 1.055] }}
          //     className="absolute left-1/2 -translate-x-1/2 px-4 py-2 bg-blue-500 font-medium text-white rounded-md"
          //     onClick={() => props.onConnectButtonClicked()}
          //   >
          //     Start a conversation
          //   </motion.button>

          <Button variant='gradient' className='w-fit' onClick={() => props.onConnectButtonClicked()} disabled={props.isLoading || !canTalkToAgent?.can_talk}>
              <span className="normal-case flex items-center justify-center gap-2">
                  {props.isLoading ? (
                    <>
                          <Loader2 className="animate-spin w-4 h-4" />
                          Obtaining Access...
                      </>
                  ) : (
                    "Talk to your Agent"
                  )}
              </span>
          </Button>
          )}
          {canTalkToAgent && !canTalkToAgent?.can_talk && (
            <AlertBox variant="error">
                  {canTalkToAgent?.message}
              </AlertBox>
          )}
        </div>
        {
            props.agentState === "connecting" && (
                <div className="flex h-fit absolute left-1/2 -translate-x-1/2  justify-center items-center gap-2 bg-gray-100 rounded-md p-2">
                    <Loader2 className="animate-spin w-4 h-4" /> Connecting to your Agent ...               
                </div>
            )
        }
      </AnimatePresence>
      <AnimatePresence>
        {props.agentState !== "disconnected" &&
          props.agentState !== "connecting" && (
            <motion.div
              initial={{ opacity: 0, top: "10px" }}
              animate={{ opacity: 1, top: 0 }}
              exit={{ opacity: 0, top: "-10px" }}
              transition={{ duration: 0.4, ease: [0.09, 1.04, 0.245, 1.055] }}
              className="flex h-fit absolute left-1/2 -translate-x-1/2  justify-center items-center bg-gray-100 rounded-md p-2"
            >
              <VoiceAssistantControlBar controls={{ leave: false }} className="p-0" />
              <DisconnectButton>
                <CloseIcon />
              </DisconnectButton>
            </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
}

function onDeviceFailure(error) {
  console.error(error);
  alert(
    "Error acquiring camera or microphone permissions. Please make sure you grant the necessary permissions in your browser and reload the tab"
  );
}
