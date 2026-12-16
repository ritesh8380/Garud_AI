import { useId } from "react";
import { createPortal } from "react-dom";
import "./phoenix-loader.css";

/**
 * Animated Garuda phoenix loader.
 *   <PhoenixLoader />                 inline (e.g. inside a panel)
 *   <PhoenixLoader overlay />         dimmed full-screen overlay (rendered in <body>)
 */
export default function PhoenixLoader({ size = 160, overlay = false, label = "Loading" }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const loader = (
    <span className="phoenix-loader" role="status" aria-live="polite" aria-label={label}>
      <svg className="phoenix-crest" style={{ width: size, height: size }} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`pxGradTorso${u}`} x1="80" y1="132" x2="122" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF4D00" /><stop offset="55%" stopColor="#FF6A00" /><stop offset="100%" stopColor="#FF8C00" />
        </linearGradient>
        <linearGradient id={`pxGradStar${u}`} x1="100" y1="30" x2="100" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9E00" /><stop offset="100%" stopColor="#FF6D00" />
        </linearGradient>
        <linearGradient id={`pxGradWingRightUpper${u}`} x1="112" y1="106" x2="188" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0077FF" /><stop offset="55%" stopColor="#00A8FF" /><stop offset="100%" stopColor="#00D4FF" />
        </linearGradient>
        <linearGradient id={`pxGradWingRightLower${u}`} x1="118" y1="118" x2="174" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0099FF" /><stop offset="100%" stopColor="#00E5FF" />
        </linearGradient>
        <linearGradient id={`pxGradWingLeftUpper${u}`} x1="12" y1="54" x2="88" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E24AA" /><stop offset="55%" stopColor="#B51FA3" /><stop offset="100%" stopColor="#D81B9C" />
        </linearGradient>
        <linearGradient id={`pxGradWingLeftLower${u}`} x1="26" y1="86" x2="82" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#AB1BB5" /><stop offset="100%" stopColor="#E91E8C" />
        </linearGradient>
        <linearGradient id={`pxGradBase${u}`} x1="100" y1="118" x2="100" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00C875" /><stop offset="60%" stopColor="#00D97E" /><stop offset="100%" stopColor="#00E68A" />
        </linearGradient>
      </defs>
      <g className="px-emblem-group">
        <path className="px-part px-wing-left-upper" d="M84 114C81 104 74 96 58 92C36 87 20 77 12 55C28 67 45 73 63 77C80 81 89 93 87 107C86 110 85 112 84 114Z" fill={`url(#pxGradWingLeftUpper${u})`} />
        <path className="px-part px-wing-left-lower" d="M79 119C76 112 70 107 57 105C41 102 31 96 26 86C38 92 49 94 61 96C73 98 80 106 80 116C80 117 79 118 79 119Z" fill={`url(#pxGradWingLeftLower${u})`} />
        <path className="px-part px-wing-right-upper" d="M116 114C119 104 126 96 142 92C164 87 180 77 188 55C172 67 155 73 137 77C120 81 111 93 113 107C114 110 115 112 116 114Z" fill={`url(#pxGradWingRightUpper${u})`} />
        <path className="px-part px-wing-right-lower" d="M121 119C124 112 130 107 143 105C159 102 169 96 174 86C162 92 151 94 139 96C127 98 120 106 120 116C120 117 121 118 121 119Z" fill={`url(#pxGradWingRightLower${u})`} />
        <path className="px-part px-torso" d="M127 67C108 65 86 71 78 86C91 86 98 92 97 101C96 109 85 116 80 128C88 123 97 116 103 107C107 101 107 95 104 90C108 79 116 72 127 67Z" fill={`url(#pxGradTorso${u})`} />
        <path className="px-part px-star" d="M100 32C102.6 41.2 105.4 44 114.6 46.6C105.4 49.2 102.6 52 100 61.2C97.4 52 94.6 49.2 85.4 46.6C94.6 44 97.4 41.2 100 32Z" fill={`url(#pxGradStar${u})`} />
        <path className="px-part px-base-left" d="M90 117L67 141L83 157C83 153 84 148 86 144L79 138L89 128C91 135 90 144 86 154C85 157 85 160 87 163L100 177L100 163L94 156C99 144 100 132 95 122C93 119 92 118 90 117Z" fill={`url(#pxGradBase${u})`} />
        <path className="px-part px-base-right" d="M110 117L133 141L100 177L100 163L121 141L111 131C109 138 110 146 114 154L108 160C102 148 100 135 105 123C107 120 108 118 110 117Z" fill={`url(#pxGradBase${u})`} />
      </g>
      </svg>
    </span>
  );
  return overlay ? createPortal(<div className="px-overlay">{loader}</div>, document.body) : loader;
}