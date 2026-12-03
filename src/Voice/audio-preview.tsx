// "use client"

// import { useEffect, useState } from "react"
// import { Play, Pause } from "lucide-react"
// import AudioPlayer, { RHAP_UI } from "react-h5-audio-player"
// import "react-h5-audio-player/lib/styles.css"
// import { Button } from "@shared/components/ui/button"

// interface AudioPreviewProps {
//   title: string
//   url: string
// }

// export default function AudioPreview({ title, url }: AudioPreviewProps) {
//   const [isPlaying, setIsPlaying] = useState(false)

//   return (
//     <div className="w-full flex flex-col max-w-sm">
//       <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
//         Preview {title}
//       </div>
      
//         <AudioPlayer
//           src={url}
//           onPlay={() => setIsPlaying(true)}
//           onPause={() => setIsPlaying(false)}
//           onEnded={() => setIsPlaying(false)}
//           showJumpControls={false}
//           showDownloadProgress={false}
//           showFilledProgress={false}
//           customControlsSection={[]}
//           customAdditionalControls={[]}
//           customProgressBarSection={[]}
//           className="!bg-transparent !shadow-none !p-0"
//         />
        
//           <button
//             type="button"
//             onClick={() => {
//               const audio = document.querySelector("audio")
//               if (audio) {
//                 if (isPlaying) {
//                   audio.pause()
//                 } else {
//                   audio.play()
//                 }
//               }
//             }}
//             className="w-8 h-8 rounded-full bg-black dark:bg-white flex items-center justify-center text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
//           >
//             {isPlaying ? (
//               <Pause className="w-4 h-4" />
//             ) : (
//               <Play className="w-4 h-4" />
//             )}
//           </button>
//         </div>
//   )
// } 

// export function AudioPreviewWithOnlyPlayButton({ title, url }: AudioPreviewProps) {
//     const [isPlaying, setIsPlaying] = useState(false);

//     useEffect(() => {
//         setIsPlaying(false);
//     },[url])
  
//     return (
//       <div className="h-full">
//           <AudioPlayer
//             src={url}
//             onPlay={() => setIsPlaying(true)}
//             onPause={() => setIsPlaying(false)}
//             onEnded={() => setIsPlaying(false)}
//             showJumpControls={false}
//             showDownloadProgress={false}
//             showFilledProgress={false}
//             customControlsSection={[]}
//             customAdditionalControls={[]}
//             customProgressBarSection={[]}
//             className="!bg-transparent !shadow-none !p-0 !hidden"
//           />
          
//           <Button
//             variant="outline"
//             className="w-fit h-full"
//               onClick={() => {
//                 const audio = document.querySelector("audio")
//                 if (audio) {
//                   if (isPlaying) {
//                     audio.pause()
//                   } else {
//                     audio.play()
//                   }
//                 }
//               }}
//             >
//               {isPlaying ? (
//                 <Pause className="w-4 h-4" />
//               ) : (
//                 <Play className="w-4 h-4" />
//               )}
//             </Button>
//           </div>
//     )
//   } 