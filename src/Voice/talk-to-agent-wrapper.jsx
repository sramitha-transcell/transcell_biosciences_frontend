// import { AnimatePresence, motion } from "framer-motion";
// import {
//   LiveKitRoom,
//   useVoiceAssistant,
//   BarVisualizer,
//   RoomAudioRenderer,
//   VoiceAssistantControlBar,
//   DisconnectButton,
// } from "@livekit/components-react";
// import { useCallback, useEffect, useState } from "react";
// import { NoAgentNotification } from "./NoAgentNotification";
// import { X as CloseIcon, Loader2 } from "lucide-react";
// // import { useKrispNoiseFilter } from "@livekit/components-react/krisp";
// import { AgentService } from "../../services/api/agent.service";
// import { useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import "@livekit/components-styles";
// import "./styles.css";
// import { Button } from "@shared/components/ui/button";
// import { GeminiVisualizer } from "./gemini-visualizer";
// import { useAtom } from "jotai";
// import { walletMinutesAtom } from "../../state/atoms";
// import { AlertBox } from "../alert-box";
// import { CanTalkToAgent } from "../can-access";
// import { useSelector } from "react-redux";
// import { cn } from "@shared/utils/utils";

// export default function VoiceChatWrapper({id, company_id, agentState, setAgentState, children, initiateButton}) {

//   const [connectionDetails, updateConnectionDetails] = useState(undefined);
//   //   this is how the agentState should be initialized
//   //   const [agentState, setAgentState] = useState("disconnected");
//   const [isLoading, setIsLoading] = useState(false);

//   const onConnectButtonClicked = useCallback(async () => {
//     try {
//         setIsLoading(true);
//         const connectionDetailsData = await AgentService.createLivekitToken(parseInt(id), company_id);

//         if (connectionDetailsData.success) {
//             updateConnectionDetails(connectionDetailsData);
//         } else {
//             toast.error("Failed to create Livekit token");
//         }
//     } catch (error) {
//         console.error('Failed to get connection details:', error);
//         toast.error("Failed to get connection details");
//     } finally {
//         setIsLoading(false);
//     }
//   }, []);

//   return (
//     <div
//       className="h-full w-full"
//     >
//       <LiveKitRoom
//         token={connectionDetails?.accessToken}
//         serverUrl={connectionDetails?.url}
//         connect={connectionDetails !== undefined}
//         audio={true}
//         video={false}
//         onMediaDeviceFailure={onDeviceFailure}
//         onDisconnected={() => {
//           updateConnectionDetails(undefined);
//         }}
//         className="items-center pt-16 flex flex-col gap-3 h-full max-w-3xl overflow-x-hidden"
//       >
//         <VisualizerWrapper setAgentState={setAgentState}>
//             {children}
//         </VisualizerWrapper>
//         <ControlBar
//           onConnectButtonClicked={onConnectButtonClicked}
//           agentState={agentState}
//           isLoading={isLoading}
//           initiateButton={initiateButton}
//         />
//         <RoomAudioRenderer />
//         <NoAgentNotification state={agentState} />
//       </LiveKitRoom>
//     </div>
//   );
// }

// function VisualizerWrapper({setAgentState, children}) {
//     const { state, audioTrack } = useVoiceAssistant();
//     useEffect(() => {
//         setAgentState(state);
//     }, [state]);
//     return (
//         <div>
//             {children}
//         </div>
//     )
// }

// function ControlBar(props) {

//   const [myWalletMinutes, setMyWalletMinutes] = useAtom(walletMinutesAtom);
//   const {company_data} = useSelector((state) => state.data);
//   const [canTalkToAgent, setCanTalkToAgent] = useState(null);

//   useEffect(() => {
//     const { can_talk, message } = CanTalkToAgent(company_data, myWalletMinutes, true);
//     setCanTalkToAgent({can_talk, message});
//   }, [company_data, myWalletMinutes]);

//   return (
//     <div className="relative w-full flex items-center justify-center pt-24">
//         <AnimatePresence>
//             <div className="flex flex-col items-center gap-2">
//                 {props.agentState === "disconnected" && (
//                     <Button className={cn('w-fit', props.initiateButton.className)} onClick={() => props.onConnectButtonClicked()} disabled={props.isLoading || !canTalkToAgent?.can_talk}>
//                         <span className="normal-case flex items-center justify-center gap-2">
//                             {props.isLoading ? (
//                                 <>
//                                     <Loader2 className="animate-spin w-4 h-4" />
//                                     Obtaining Access...
//                                 </>
//                             ) : (
//                                 props.initiateButton.button
//                             )}
//                         </span>
//                         </Button>
//                 )}
//                 {canTalkToAgent && !canTalkToAgent?.can_talk && (
//                     <AlertBox variant="error">
//                         {canTalkToAgent?.message}
//                     </AlertBox>
//                 )}
//             </div>
//             {
//                 props.agentState === "connecting" && (
//                     <div className="flex h-fit justify-center items-center gap-2 bg-gray-100 rounded-md p-2">
//                         <Loader2 className="animate-spin w-4 h-4" /> Connecting to your Agent ...               
//                     </div>
//                 )
//             }
//         </AnimatePresence>
//         <AnimatePresence>
//             {props.agentState !== "disconnected" &&
//                 props.agentState !== "connecting" && (
//                     <motion.div
//                     initial={{ opacity: 0, top: "10px" }}
//                     animate={{ opacity: 1, top: 0 }}
//                     exit={{ opacity: 0, top: "-10px" }}
//                     transition={{ duration: 0.4, ease: [0.09, 1.04, 0.245, 1.055] }}
//                     className="flex h-fit justify-center items-center bg-gray-100 rounded-md p-2"
//                     >
//                         <VoiceAssistantControlBar controls={{ leave: false }} className="p-0 text-sm" />
//                         <DisconnectButton>
//                             <CloseIcon />
//                         </DisconnectButton>
//                     </motion.div>
//                 )
//             }
//         </AnimatePresence>
//     </div>
//   );
// }

// function onDeviceFailure(error) {
//   console.error(error);
//   alert(
//     "Error acquiring camera or microphone permissions. Please make sure you grant the necessary permissions in your browser and reload the tab"
//   );
// }
