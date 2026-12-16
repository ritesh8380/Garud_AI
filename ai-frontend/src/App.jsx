import { useState, useRef, useEffect } from "react";
import {
  supabase,
  listConversations,
  createConversation,
  toggleConversationStar,
  deleteConversation,
  listMessages,
  saveMessage,
} from "./database";
import AuthScreen from "./Authscreen";
import FormattedMessage from "./FormattedMessage";
import Sidebar from "./Sidebar";
import DevCodeHelper from "./DevCodeHelper";
import normalModeIcon from "./assets/icons/normal_mode.png";
import educationModeIcon from "./assets/icons/education_mode.png";
import devilModeIcon from "./assets/icons/devil_mode.png";
import developerModeIcon from "./assets/icons/developer_mode.png";
import garudaLogo from "./assets/garuda-logo.png";

const DARK = {
  bg: "#212121", text: "#ececec", subText: "#8e8ea0", dimText: "#4a4a5a",
  inputBg: "#2f2f2f", inputBorder: "#3a3a3a", inputHoverBorder: "#666",
  userPillBg: "#2f2f2f", userPillBorder: "#3a3a3a", userText: "#ececec",
  assistantText: "#d1d1d1", sendBtnBg: "#ffffff", sendBtnText: "#212121",
  sendBtnDisabled: "#3a3a3a", avatarBot: "#ab68ff", hintText: "#3a3a4a",
  chipBg: "transparent", chipBorder: "#3a3a3a", chipHoverBg: "#2f2f2f",
  modalBg: "#2f2f2f", modalOverlay: "rgba(0,0,0,0.8)", scrollThumb: "#3a3a3a",
  topbarBorder: "#2a2a2a", codeBg: "#181818", codeHeadBg: "#242424",
  tokKeyword: "#c586c0", tokString: "#ce9178", tokComment: "#6a9955",
  tokNumber: "#b5cea8", tokFunc: "#dcdcaa", tokPre: "#569cd6",
};

const LIGHT = {
  bg: "#ffffff", text: "#0d0d0d", subText: "#6e6e80", dimText: "#acacbe",
  inputBg: "#f4f4f5", inputBorder: "#e5e5e5", inputHoverBorder: "#aaa",
  userPillBg: "#f4f4f5", userPillBorder: "#e5e5e5", userText: "#0d0d0d",
  assistantText: "#374151", sendBtnBg: "#0d0d0d", sendBtnText: "#ffffff",
  sendBtnDisabled: "#e5e5e5", avatarBot: "#ab68ff", hintText: "#d1d1d1",
  chipBg: "transparent", chipBorder: "#e5e5e5", chipHoverBg: "#f4f4f5",
  modalBg: "#f4f4f5", modalOverlay: "rgba(0,0,0,0.4)", scrollThumb: "#e5e5e5",
  topbarBorder: "#f0f0f0", codeBg: "#f6f6f7", codeHeadBg: "#ececee",
  tokKeyword: "#af00db", tokString: "#a31515", tokComment: "#008000",
  tokNumber: "#098658", tokFunc: "#795e26", tokPre: "#0000ff",
};

function buildCSS(t) {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;500&display=swap');
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body, #root {
      height: 100%;
      width: 100%;
      max-width: none;
      margin: 0;
      padding: 0;
      text-align: left;
    }
    body {
      font-family: 'Inter', sans-serif;
      background: ${t.bg};
      color: ${t.text};
      overflow: hidden;
      transition: background 0.3s, color 0.3s;
    }
    .app-layout {
      height: 100vh;
      width: 100%;
      display: flex;
      overflow: hidden;
    }
    .shell {
      flex: 1;
      min-width: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      animation: shellIn 0.4s cubic-bezier(.2,.8,.3,1) both;
    }
    @keyframes shellIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .sidebar {
      width: 260px;
      flex-shrink: 0;
      height: 100%;
      background: ${t.bg};
      border-right: 1px solid ${t.topbarBorder};
      display: flex;
      flex-direction: column;
      transition: margin-left 0.25s ease, background 0.3s, border-color 0.3s;
    }
    .sidebar.closed {
      margin-left: -260px;
    }
    .sidebar-top {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 12px;
      border-bottom: 1px solid ${t.topbarBorder};
    }
    .sidebar-new {
      flex: 1;
      height: 36px;
      border-radius: 10px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.text};
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background 0.15s ease, transform 0.12s ease;
    }
    .sidebar-new:hover { background: ${t.inputBg}; }
    .sidebar-new:active { transform: scale(0.97); }
    .sidebar-star-badge {
      position: relative;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .sidebar-star-badge:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .sidebar-star-badge.active {
      color: #f5b942;
      border-color: rgba(245,185,66,0.4);
      background: rgba(245,185,66,0.12);
    }
    .star-count {
      position: absolute;
      top: -5px;
      right: -5px;
      min-width: 15px;
      height: 15px;
      padding: 0 3px;
      border-radius: 999px;
      background: #f5b942;
      color: #1a1200;
      font-size: 10px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
    .sidebar-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .sidebar-list::-webkit-scrollbar { width: 5px; }
    .sidebar-list::-webkit-scrollbar-thumb {
      background: ${t.scrollThumb};
      border-radius: 3px;
    }
    .sidebar-empty {
      text-align: center;
      font-size: 12px;
      color: ${t.subText};
      padding: 24px 12px;
    }
    .sidebar-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 9px 10px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      color: ${t.subText};
      transition: background 0.15s ease, color 0.15s ease;
    }
    .sidebar-item:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .sidebar-item.active {
      background: ${t.chipHoverBg};
      color: ${t.text};
    }
    .sidebar-item-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }
    .sidebar-item-actions {
      display: flex;
      gap: 2px;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .sidebar-item:hover .sidebar-item-actions, .sidebar-item.active .sidebar-item-actions {
      opacity: 1;
    }
    .sidebar-icon-btn {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: none;
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .sidebar-icon-btn:hover {
      background: ${t.chipHoverBg};
      color: ${t.text};
    }
    .sidebar-icon-btn.starred { color: #f5b942; }
    .sidebar-note {
      padding: 10px 14px;
      font-size: 10.5px;
      color: ${t.dimText};
      text-align: center;
      border-top: 1px solid ${t.topbarBorder};
      letter-spacing: 0.02em;
    }
    .sidebar-toggle-btn { display: flex; }
    .sidebar-backdrop { display: none; }
    @media (max-width: 860px) {
      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 30;
        box-shadow: 0 0 40px rgba(0,0,0,0.3);
        max-width: 82vw;
      }
      .sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.45);
        z-index: 25;
        animation: fadeO 0.2s both;
      }
    }
    .splash {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${t.bg};
    }
    .splash-eagle {
      font-size: 40px;
      animation: pulseScale 1.4s ease-in-out infinite;
    }
    @keyframes pulseScale {
      0%,100% { transform: scale(1); opacity: 0.7; }
      50% { transform: scale(1.12); opacity: 1; }
    }
    .topbar {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 20px;
      border-bottom: 1px solid ${t.topbarBorder};
      background: ${t.bg};
      z-index: 10;
      transition: background 0.3s, border-color 0.3s;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .brand-icon {
      font-size: 20px;
      display: inline-block;
      animation: soar 6s ease-in-out infinite;
    }
    @keyframes soar {
      0%,100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-2px) rotate(-4deg); }
    }
    .brand-name {
      font-family: 'Syne', sans-serif;
      font-size: 16px;
      font-weight: 800;
      color: ${t.text};
      letter-spacing: 0.01em;
      transition: color 0.3s;
    }
    .topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      position: relative;
    }
    .icon-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease, border-color 0.18s ease;
    }
    .icon-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .icon-btn:active { transform: translateY(0) scale(0.94); }
    .dev-btn {
      height: 32px;
      padding: 0 14px;
      border-radius: 8px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease;
    }
    .dev-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .dev-btn:active { transform: translateY(0) scale(0.96); }
    .avatar-btn {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid ${t.inputBorder};
      background: linear-gradient(135deg,#ab68ff,#8b3cff);
      color: #fff;
      font-family: 'Syne', sans-serif;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease, box-shadow 0.2s ease;
    }
    .avatar-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 14px rgba(171,104,255,0.35);
    }
    .account-menu {
      position: absolute;
      top: 40px;
      right: 0;
      width: 220px;
      background: ${t.modalBg};
      border: 1px solid ${t.inputBorder};
      border-radius: 12px;
      padding: 10px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.25);
      animation: menuIn 0.16s cubic-bezier(.2,.8,.3,1) both;
      z-index: 20;
    }
    @keyframes menuIn {
      from { opacity: 0; transform: translateY(-6px) scale(0.98); }
      to { opacity: 1; transform: none; }
    }
    .account-email {
      font-size: 12px;
      color: ${t.subText};
      padding: 6px 8px 10px;
      word-break: break-all;
      border-bottom: 1px solid ${t.inputBorder};
      margin-bottom: 6px;
    }
    .account-signout {
      width: 100%;
      text-align: left;
      padding: 9px 8px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: ${t.text};
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      cursor: pointer;
      transition: background 0.15s;
    }
    .account-signout:hover { background: ${t.inputBg}; }
    .conversation {
      flex: 1;
      width: 100%;
      overflow-y: auto;
      padding: 32px 24px 16px;
      display: flex;
      flex-direction: column;
      scroll-behavior: smooth;
    }
    .conversation::-webkit-scrollbar { width: 5px; }
    .conversation::-webkit-scrollbar-thumb {
      background: ${t.scrollThumb};
      border-radius: 3px;
    }
    .welcome {
      margin: auto;
      text-align: center;
      padding: 20px 16px;
      animation: wIn 0.5s cubic-bezier(.2,.8,.3,1) both;
    }
    @keyframes wIn {
      from { opacity:0; transform:translateY(14px); }
      to { opacity:1; transform:none; }
    }
    .welcome-eagle {
      font-size: 52px;
      margin-bottom: 20px;
      display: block;
      animation: float 5s ease-in-out infinite;
    }
    @keyframes float {
      0%,100% { transform:translateY(0); }
      50% { transform:translateY(-8px); }
    }
    .welcome-title {
      font-family: 'Syne', sans-serif;
      font-size: 30px;
      font-weight: 800;
      color: ${t.text};
      margin-bottom: 10px;
      letter-spacing: -0.02em;
      transition: color 0.3s;
    }
    .welcome-sub {
      font-size: 14px;
      color: ${t.subText};
      margin-bottom: 32px;
      line-height: 1.6;
      transition: color 0.3s;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
    }
    .chip {
      font-size: 13px;
      padding: 9px 18px;
      border-radius: 999px;
      border: 1px solid ${t.chipBorder};
      background: ${t.chipBg};
      color: ${t.subText};
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
    }
    .chip:hover {
      background: ${t.chipHoverBg};
      color: ${t.text};
      border-color: ${t.inputHoverBorder};
      transform: translateY(-2px);
    }
    .chip:active { transform: translateY(0) scale(0.97); }
    .msg-block {
      padding: 18px 0;
      animation: mIn 0.35s cubic-bezier(.2,.8,.2,1) both;
    }
    @keyframes mIn {
      from { opacity:0; transform:translateY(10px); }
      to { opacity:1; transform:none; }
    }
    .msg-block.user {
      display: flex;
      justify-content: flex-end;
    }
    .user-pill-row {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      max-width: 100%;
    }
    .user-edit-toggle {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
    }
    .user-pill-row:hover .user-edit-toggle { opacity: 1; }
    .user-edit-toggle:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .user-edit-wrap {
      width: 100%;
      max-width: 72%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-end;
    }
    .user-edit-textarea {
      width: 100%;
      background: ${t.inputBg};
      border: 1px solid ${t.inputHoverBorder};
      border-radius: 14px;
      padding: 12px 16px;
      font-family: 'Inter', sans-serif;
      font-size: 15px;
      line-height: 1.65;
      color: ${t.text};
      resize: none;
      outline: none;
      box-sizing: border-box;
    }
    .user-edit-actions {
      display: flex;
      gap: 8px;
    }
    .user-edit-btn {
      height: 30px;
      padding: 0 14px;
      border-radius: 8px;
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid ${t.inputBorder};
      transition: opacity 0.15s ease;
    }
    .user-edit-btn.cancel {
      background: transparent;
      color: ${t.subText};
    }
    .user-edit-btn.cancel:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .user-edit-btn.save {
      background: linear-gradient(90deg,#ab68ff,#8b3cff);
      color: #fff;
      border: none;
    }
    .user-edit-btn.save:hover:not(:disabled) { opacity: 0.88; }
    .user-edit-btn.save:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .user-pill {
      max-width: 72%;
      background: ${t.userPillBg};
      border: 1px solid ${t.userPillBorder};
      border-radius: 20px;
      padding: 12px 18px;
      font-size: 15px;
      line-height: 1.65;
      color: ${t.userText};
      white-space: pre-wrap;
      word-break: break-word;
      transition: background 0.3s, color 0.3s;
    }
    .msg-block.bot {
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }
    .bot-avatar {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      background: ${t.avatarBot}18;
      border: 1px solid ${t.avatarBot}30;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      flex-shrink: 0;
      margin-top: 3px;
      animation: avatarPop 0.35s cubic-bezier(.34,1.56,.64,1) both;
    }
    @keyframes avatarPop {
      from { transform: scale(0.6); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .bot-content {
      flex: 1;
      font-size: 15px;
      line-height: 1.78;
      color: ${t.assistantText};
      word-break: break-word;
      padding-top: 1px;
      transition: color 0.3s;
      min-width: 0;
    }
    .bot-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .msg-actions {
      display: flex;
      flex-direction: row;
      gap: 6px;
      align-self: flex-start;
    }
    .speak-btn {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
      align-self: flex-start;
    }
    .speak-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .speak-btn:active { transform: translateY(0) scale(0.94); }
    .speak-btn.speaking {
      color: ${t.avatarBot};
      border-color: ${t.avatarBot}55;
      background: ${t.avatarBot}14;
    }
    .speak-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      transform: none;
    }
    .typing-block {
      display: flex;
      gap: 14px;
      align-items: flex-start;
      padding: 18px 0;
      animation: mIn 0.25s ease both;
    }
    .typing-dots {
      display: flex;
      gap: 4px;
      align-items: center;
      padding-top: 5px;
    }
    .typing-stage-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-top: 4px;
    }
    .typing-stage-text {
      font-size: 13px;
      color: ${t.subText};
      animation: stageFade 0.3s ease both;
    }
    @keyframes stageFade {
      from { opacity: 0; transform: translateY(3px); }
      to { opacity: 1; transform: none; }
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: ${t.subText};
      animation: blink 1.4s ease-in-out infinite;
    }
    .dot:nth-child(2){animation-delay:.2s} .dot:nth-child(3){animation-delay:.4s}
    @keyframes blink {
      0%,60%,100% { opacity:.15; transform:scale(.85); }
      30% { opacity:1; transform:scale(1); }
    }
    .input-wrapper {
      width: 100%;
      padding: 10px 24px 20px;
    }
    .input-box {
      position: relative;
      background: ${t.inputBg};
      border: 1px solid ${t.inputBorder};
      border-radius: 16px;
      padding: 12px 12px 12px 18px;
      display: flex;
      align-items: flex-end;
      gap: 10px;
      transition: border-color 0.2s ease, background 0.3s, box-shadow 0.2s ease;
    }
    .input-box:focus-within {
      border-color: ${t.inputHoverBorder};
      box-shadow: 0 0 0 3px ${t.avatarBot}14;
    }
    textarea {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      color: ${t.text};
      font-family: 'Inter', sans-serif;
      font-size: 15px;
      line-height: 1.6;
      resize: none;
      min-height: 24px;
      max-height: 180px;
      overflow-y: auto;
      caret-color: ${t.text};
      transition: color 0.3s;
    }
    textarea::placeholder { color: ${t.dimText}; }
    .send-btn {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: none;
      background: ${t.sendBtnBg};
      color: ${t.sendBtnText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: opacity 0.15s ease, transform 0.12s ease, background 0.3s;
    }
    .send-btn:hover:not(:disabled) {
      opacity: 0.82;
      transform: translateY(-1px);
    }
    .send-btn:active:not(:disabled) { transform: scale(0.92); }
    .send-btn:disabled {
      background: ${t.sendBtnDisabled};
      color: ${t.subText};
      cursor: not-allowed;
      opacity: 0.5;
    }
    .send-btn.stop-mode {
      background: #ef4444;
      color: #fff;
      opacity: 1;
      cursor: pointer;
    }
    .send-btn.stop-mode:hover { opacity: 0.85; }
    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      color: ${t.subText};
    }
    .sdot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      transition: background 0.4s, box-shadow 0.4s;
    }
    .sdot.online {
      background: #10a37f;
      box-shadow: 0 0 6px #10a37f99;
      animation: spulse 2.5s ease-in-out infinite;
    }
    .sdot.offline {
      background: #ef4444;
      box-shadow: 0 0 6px #ef444488;
      animation: none;
    }
    @keyframes spulse {
      0%,100% { box-shadow:0 0 3px #10a37f66; }
      50% { box-shadow:0 0 10px #10a37f; }
    }
    .hint {
      text-align: center;
      font-size: 11px;
      color: ${t.hintText};
      margin-top: 10px;
      letter-spacing: 0.02em;
      transition: color 0.3s;
    }
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: ${t.modalOverlay};
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      backdrop-filter: blur(8px);
      animation: fadeO 0.2s both;
    }
    @keyframes fadeO {
      from { opacity:0; }
      to { opacity:1; }
    }
    .modal {
      background: ${t.modalBg};
      border: 1px solid ${t.inputBorder};
      border-radius: 20px;
      width: 300px;
      padding: 32px 24px 24px;
      position: relative;
      text-align: center;
      animation: slideU 0.25s cubic-bezier(.34,1.56,.64,1) both;
      box-shadow: 0 24px 60px rgba(0,0,0,0.4);
      transition: background 0.3s, width 0.2s ease;
    }
    .modal.wide {
      width: min(560px, 90vw);
      text-align: left;
    }
    .modal-tabs {
      display: flex;
      gap: 6px;
      margin: 16px 0 18px;
      border-bottom: 1px solid ${t.inputBorder};
    }
    .modal-tab {
      flex: 1;
      padding: 8px 4px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      color: ${t.subText};
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: color 0.15s, border-color 0.15s;
    }
    .modal-tab.active {
      color: ${t.text};
      border-bottom-color: #ab68ff;
    }
    .modal-tab:hover { color: ${t.text}; }
    @keyframes slideU {
      from { opacity:0; transform:translateY(18px); }
      to { opacity:1; transform:none; }
    }
    .modal-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      transition: background 0.15s, color 0.15s;
    }
    .modal-close:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .modal-eagle {
      font-size: 40px;
      margin-bottom: 12px;
      display: block;
    }
    .modal-name {
      font-family: 'Syne', sans-serif;
      font-size: 20px;
      font-weight: 800;
      color: ${t.text};
      margin-bottom: 4px;
      transition: color 0.3s;
    }
    .modal-label {
      font-size: 11px;
      color: ${t.subText};
      margin-bottom: 20px;
      letter-spacing: 0.06em;
    }
    .modal-divider {
      height: 1px;
      background: ${t.inputBorder};
      margin: 0 0 20px;
    }
    .modal-links {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .modal-insta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      border-radius: 10px;
      border: 1px solid ${t.inputBorder};
      background: ${t.inputBg};
      color: ${t.text};
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      text-decoration: none;
      transition: opacity 0.15s;
    }
    .modal-insta:hover { opacity: 0.7; }
    .insta-icon {
      width: 18px;
      height: 18px;
      background: linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888);
      border-radius: 5px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .insta-icon svg {
      width: 11px;
      height: 11px;
      fill: #fff;
    }
    .modal-built {
      margin-top: 16px;
      font-size: 10px;
      color: ${t.dimText};
      letter-spacing: 0.08em;
    }

    .md-body {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .md-p { margin: 0; }
    .md-h {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      color: ${t.text};
      line-height: 1.3;
      margin-top: 4px;
    }
    .md-h3 { font-size: 17px; }
    .md-h4 { font-size: 16px; }
    .md-h5 { font-size: 15px; }
    .md-ul, .md-ol {
      padding-left: 22px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .md-ul li, .md-ol li { padding-left: 2px; }
    .md-strong {
      color: ${t.text};
      font-weight: 700;
    }
    .md-em { font-style: italic; }
    .md-inline-code {
      display: inline;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 0.88em;
      background: ${t.codeBg};
      padding: 2px 6px;
      border-radius: 5px;
      color: ${t.text};
    }
    .md-link {
      color: ${t.avatarBot};
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .md-code-block {
      border: 1px solid ${t.inputBorder};
      border-radius: 10px;
      overflow: hidden;
      margin: 2px 0;
    }
    .md-code-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 12px;
      background: ${t.codeHeadBg};
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px;
      color: ${t.subText};
      text-transform: lowercase;
    }
    .md-copy-btn {
      background: transparent;
      border: 1px solid ${t.inputBorder};
      color: ${t.subText};
      font-family: 'Inter', sans-serif;
      font-size: 11px;
      padding: 3px 9px;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;
    }
    .md-copy-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
    }
    .md-code-block pre {
      margin: 0;
      padding: 12px 14px;
      overflow-x: hidden;
      background: ${t.codeBg};
    }
    .md-code-block code {
      display: block;
      background: transparent;
      padding: 0;
      border-radius: 0;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
      color: ${t.text};
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .tok-keyword { color: ${t.tokKeyword}; font-weight: 600; }
    .tok-string { color: ${t.tokString}; }
    .tok-comment { color: ${t.tokComment}; font-style: italic; }
    .tok-number { color: ${t.tokNumber}; }
    .tok-func { color: ${t.tokFunc}; }
    .tok-pre { color: ${t.tokPre}; }
    .md-del {
      opacity: 0.6;
      text-decoration: line-through;
    }
    .md-hr {
      border: none;
      border-top: 1px solid ${t.inputBorder};
      margin: 6px 0;
    }
    .md-blockquote {
      border-left: 3px solid ${t.avatarBot};
      padding: 2px 14px;
      margin: 2px 0;
      color: ${t.subText};
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .md-blockquote .md-p { margin: 0; }
    .md-table-wrap {
      overflow-x: auto;
      margin: 2px 0;
      border: 1px solid ${t.inputBorder};
      border-radius: 10px;
    }
    .md-table {
      border-collapse: collapse;
      width: 100%;
      font-size: 13.5px;
    }
    .md-table th, .md-table td {
      padding: 8px 12px;
      text-align: left;
      border-bottom: 1px solid ${t.inputBorder};
      white-space: nowrap;
    }
    .md-table thead th {
      background: ${t.codeHeadBg};
      color: ${t.text};
      font-weight: 600;
    }
    .md-table tbody tr:last-child td { border-bottom: none; }
    .md-math-block {
      overflow-x: auto;
      padding: 10px 4px;
      margin: 2px 0;
    }
    .md-math-inline {
      display: inline-block;
      vertical-align: middle;
    }
    .md-math-block .katex,
    .md-math-inline .katex {
      color: ${t.text};
      font-size: 1.05em;
    }

    .mode-toggle-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .mode-toggle-btn {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid ${t.inputBorder};
      background: ${t.modalBg};
      color: var(--glow);
      font-size: 15px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 0 3px var(--glow), 0 0 10px var(--glow), 0 2px 8px rgba(0,0,0,0.2);
      transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
      animation: modeGlow 2.6s ease-in-out infinite;
    }
    .mode-toggle-btn:hover { transform: translateY(-2px); }
    .mode-toggle-btn:active { transform: translateY(0) scale(0.94); }
    .mode-toggle-btn.open {
      transform: scale(0.92);
      opacity: 0.85;
    }
    @keyframes modeGlow {
      0%,100% { box-shadow: 0 0 0 3px var(--glow), 0 0 8px var(--glow), 0 2px 8px rgba(0,0,0,0.2); }
      50% { box-shadow: 0 0 0 3px var(--glow), 0 0 16px var(--glow), 0 2px 8px rgba(0,0,0,0.2); }
    }
    .mode-row {
      position: absolute;
      left: 0;
      right: 0;
      bottom: calc(100% + 12px);
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 10px;
      background: ${t.modalBg};
      border: 1px solid ${t.inputBorder};
      border-radius: 16px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.3);
      animation: modeRowIn 0.2s cubic-bezier(.2,.8,.3,1) both;
      z-index: 6;
    }
    .mode-row::-webkit-scrollbar { height: 4px; }
    .mode-row::-webkit-scrollbar-thumb {
      background: ${t.scrollThumb};
      border-radius: 3px;
    }
    @keyframes modeRowIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: none; }
    }
    .mode-row-item {
      flex: 1 0 auto;
      min-width: 78px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 10px 10px;
      border-radius: 12px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease, box-shadow 0.2s ease;
    }
    .mode-row-item:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-2px);
    }
    .mode-row-item:active { transform: translateY(0) scale(0.96); }
    .mode-row-item.active {
      color: ${t.text};
      border-color: transparent;
      box-shadow: 0 0 0 2px var(--glow), 0 0 14px var(--glow);
    }
    .mode-row-icon {
      width: 26px;
      height: 26px;
      object-fit: contain;
      display: block;
      user-select: none;
    }
    .mode-toggle-icon {
      width: 22px;
      height: 22px;
      object-fit: contain;
      display: block;
      pointer-events: none;
      user-select: none;
    }
    .mode-row-item svg {
      color: var(--glow);
      transition: transform 0.15s ease;
    }
    .mode-row-item:hover svg { transform: scale(1.08); }
    .mode-row-label {
      font-size: 10.5px;
      font-weight: 500;
      white-space: nowrap;
    }

    .attach-btn {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      flex-shrink: 0;
      transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
    }
    .attach-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .attach-btn:active { transform: translateY(0) scale(0.94); }
    .mic-btn {
      height: 34px;
      min-width: 34px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      flex-shrink: 0;
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    }
    .mic-btn:hover:not(:disabled) {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .mic-btn:active:not(:disabled) { transform: translateY(0) scale(0.94); }
    .mic-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .mic-btn.recording,
    .mic-btn.recording:hover:not(:disabled) {
      color: #ef4444;
      border-color: #ef444466;
      background: #ef444414;
    }
    .mic-rec-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      animation: micPulse 1.2s ease-in-out infinite;
    }
    @keyframes micPulse {
      0%, 100% { box-shadow: 0 0 0 0 #ef444466; opacity: 1; }
      50% { box-shadow: 0 0 0 5px #ef444400; opacity: 0.7; }
    }
    .mic-spinner {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid ${t.inputBorder};
      border-top-color: #ab68ff;
      animation: micSpin 0.7s linear infinite;
    }
    @keyframes micSpin {
      to { transform: rotate(360deg); }
    }
    .mic-error {
      font-size: 12px;
      color: #ef4444;
      background: rgba(239,68,68,0.08);
      border: 1px solid rgba(239,68,68,0.25);
      border-radius: 10px;
      padding: 8px 12px;
      margin-bottom: 8px;
      animation: mIn 0.25s ease both;
    }
    .file-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 2px 8px;
    }
    .file-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      padding: 5px 8px 5px 10px;
      border-radius: 8px;
      border: 1px solid ${t.inputBorder};
      background: ${t.inputBg};
      color: ${t.text};
      max-width: 220px;
    }
    .file-chip-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .file-chip-thumb {
      width: 18px;
      height: 18px;
      border-radius: 4px;
      object-fit: cover;
      flex-shrink: 0;
    }
    .file-chip-remove {
      border: none;
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 2px;
      flex-shrink: 0;
    }
    .file-chip-remove:hover { color: ${t.text}; }
    .msg-file-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
      justify-content: flex-end;
    }
    .msg-file-chip {
      font-size: 11px;
      padding: 4px 9px;
      border-radius: 7px;
      background: rgba(255,255,255,0.12);
      color: ${t.userText};
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .msg-file-chip .source-num-badge {
      background: rgba(255,255,255,0.22);
      color: ${t.userText};
    }
    .msg-referenced {
      font-size: 11px;
      color: rgba(255,255,255,0.7);
      margin-top: 6px;
      text-align: right;
    }

    .sources-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .sources-btn {
      height: 34px;
      min-width: 34px;
      padding: 0 9px;
      border-radius: 10px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.subText};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      font-size: 14px;
      flex-shrink: 0;
      transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
    }
    .sources-btn:hover {
      background: ${t.inputBg};
      color: ${t.text};
      transform: translateY(-1px);
    }
    .sources-btn:active { transform: translateY(0) scale(0.94); }
    .sources-btn:disabled {
      opacity: 0.4;
      cursor: default;
      transform: none;
    }
    .sources-count {
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      border-radius: 999px;
      background: #4f8cff;
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .source-num-badge {
      flex-shrink: 0;
      min-width: 22px;
      height: 20px;
      padding: 0 5px;
      border-radius: 999px;
      background: rgba(79,140,255,0.15);
      color: #4f8cff;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Floating attachments gallery — a modern subwindow of thumbnail cards */
    .sources-modal {
      width: min(640px, 92vw);
      max-height: 80vh;
      padding: 20px 20px 16px;
      text-align: left;
      display: flex;
      flex-direction: column;
    }
    .sources-modal-title {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 17px;
      margin-bottom: 2px;
    }
    .sources-modal-sub {
      font-size: 12px;
      color: ${t.subText};
      margin-bottom: 16px;
    }
    .sources-empty {
      font-size: 13px;
      color: ${t.subText};
      padding: 24px 4px;
      text-align: center;
    }
    .attachments-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 12px;
      overflow-y: auto;
      padding: 2px 2px 4px;
    }
    .attachment-card {
      position: relative;
      border: 1px solid ${t.inputBorder};
      border-radius: 14px;
      background: ${t.inputBg};
      overflow: hidden;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .attachment-card:hover {
      transform: translateY(-2px);
      border-color: ${t.inputHoverBorder};
      box-shadow: 0 8px 20px rgba(0,0,0,0.18);
    }
    .attachment-card .source-num-badge {
      position: absolute;
      top: 7px;
      left: 7px;
      z-index: 2;
      background: rgba(0,0,0,0.55);
      color: #fff;
      backdrop-filter: blur(4px);
    }
    .attachment-thumb {
      height: 96px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${t.codeBg};
      overflow: hidden;
      position: relative;
    }
    .attachment-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .attachment-thumb-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${t.subText};
      position: relative;
    }
    .attachment-thumb-snippet {
      position: absolute;
      inset: 0;
      padding: 8px;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 8px;
      line-height: 1.35;
      color: ${t.subText};
      opacity: 0.55;
      overflow: hidden;
      white-space: pre-wrap;
      word-break: break-all;
      -webkit-mask-image: linear-gradient(to bottom, black 40%, transparent 95%);
      mask-image: linear-gradient(to bottom, black 40%, transparent 95%);
    }
    .attachment-preview-hint {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: rgba(0,0,0,0.35);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .attachment-card:hover .attachment-preview-hint { opacity: 1; }
    .attachment-card-body {
      padding: 8px 10px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .attachment-card-name {
      font-size: 12px;
      font-weight: 500;
      color: ${t.text};
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .attachment-card-meta {
      font-size: 10.5px;
      color: ${t.subText};
    }
    .attachment-use-btn {
      align-self: flex-start;
      font-size: 10.5px;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid ${t.inputBorder};
      background: transparent;
      color: ${t.text};
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .attachment-use-btn:hover {
      background: rgba(79,140,255,0.15);
      border-color: #4f8cff;
      color: #4f8cff;
    }
    .sources-modal-hint {
      font-size: 11px;
      color: ${t.subText};
      padding-top: 12px;
      margin-top: 12px;
      border-top: 1px solid ${t.inputBorder};
      line-height: 1.4;
    }
    .sources-modal-hint code {
      background: ${t.inputBg};
      padding: 1px 4px;
      border-radius: 4px;
    }

    /* Large single-attachment preview, layered above the gallery */
    .preview-modal-overlay { z-index: 110; }
    .preview-modal {
      width: min(720px, 92vw);
      max-height: 86vh;
      padding: 18px 18px 16px;
      text-align: left;
      display: flex;
      flex-direction: column;
    }
    .preview-modal-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      padding-right: 32px;
    }
    .preview-modal-name {
      font-size: 14px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .preview-modal-body {
      flex: 1;
      overflow: auto;
      border-radius: 10px;
      background: ${t.codeBg};
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .preview-modal-body img {
      max-width: 100%;
      max-height: 68vh;
      object-fit: contain;
      display: block;
      margin: auto;
    }
    .preview-modal-body pre {
      width: 100%;
      max-height: 68vh;
      overflow: auto;
      padding: 14px;
      margin: 0;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 12px;
      line-height: 1.5;
      color: ${t.text};
      white-space: pre-wrap;
      word-break: break-word;
      text-align: left;
    }
    .preview-modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 14px;
    }

    .theme-round-btn { width: 36px; height: 36px; border-radius: 50%; border: 1px solid ${t.inputBorder}; background: ${t.inputBg}; color: ${t.text}; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.18); transition: transform 0.2s ease, border-color 0.2s ease, background 0.3s, color 0.3s; }
    .theme-round-btn:hover { transform: rotate(15deg) scale(1.06); border-color: #ab68ff; }
    .theme-round-btn:active { transform: scale(0.94); }
    @media (max-width: 480px) { .theme-round-btn { width: 32px; height: 32px; } }

    /* Garuda logo replacements for the old eagle emoji */
    img.splash-eagle { width: 84px; height: auto; font-size: 0; }
    img.modal-eagle { width: 76px; height: auto; margin: 0 auto 12px; font-size: 0; }
    img.brand-icon { width: 30px; height: auto; font-size: 0; }
    img.welcome-eagle { width: 120px; height: auto; margin: 0 auto 20px; font-size: 0; }
    .bot-avatar img { width: 16px; height: auto; display: block; }

    @media (prefers-reduced-motion: reduce) {
      .shell, .msg-block, .welcome, .welcome-eagle, .brand-icon, .modal, .modal-overlay,
      .chip, .send-btn, .icon-btn, .dev-btn, .account-menu, .bot-avatar, .mode-toggle-btn, .mode-row, .mode-row-item, .mic-rec-dot {
        animation: none !important;
        transition: none !important;
      }
    }

    @media (max-width: 860px) {
      .topbar { padding: 10px 14px; }
      .conversation { padding: 20px 14px 12px; }
      .input-wrapper { padding: 8px 14px 16px; }
      .welcome-title { font-size: 24px; }
      .welcome-eagle {
        font-size: 42px;
        margin-bottom: 14px;
      }
      .user-pill { max-width: 85%; }
      .msg-block.bot { gap: 10px; }
      .dev-btn {
        padding: 0 12px;
        font-size: 11.5px;
      }
      .topbar-right { gap: 6px; }
      .modal { width: min(300px, 88vw); }
      .account-menu { width: min(220px, 80vw); }
    }

    @media (max-width: 480px) {
      .topbar { padding: 8px 10px; }
      .brand-name { display: none; }
      .status-label { display: none; }
      .status-badge {
        padding: 0 8px;
        height: 28px;
        gap: 0;
      }
      .icon-btn, .avatar-btn {
        width: 30px;
        height: 30px;
      }
      .dev-btn { padding: 0 9px; }
      .conversation { padding: 16px 10px 8px; }
      .msg-block { padding: 14px 0; }
      .user-pill {
        max-width: 90%;
        padding: 10px 14px;
        font-size: 14px;
      }
      .bot-content, textarea { font-size: 14.5px; }
      .input-wrapper { padding: 8px 10px 14px; }
      .input-box {
        padding: 10px 10px 10px 14px;
        gap: 6px;
      }
      .mode-toggle-btn, .attach-btn, .send-btn {
        width: 32px;
        height: 32px;
      }
      .mic-btn {
        height: 32px;
        min-width: 32px;
      }
      .mode-row-item {
        min-width: 66px;
        padding: 8px 6px;
      }
      .mode-row-label { font-size: 10px; }
      .welcome-title { font-size: 21px; }
      .chip {
        padding: 8px 14px;
        font-size: 12.5px;
      }
    }
  `;
}

/* ------------------------------------------------------------------ */
/* Icons — all share the same outline style: 24×24 viewBox, no fill,   */
/* 2px round-capped stroke in currentColor (matches ThemeIcon).        */
/* ------------------------------------------------------------------ */
const Icon = ({ size = 16, children, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: "block", flexShrink: 0 }}
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

const SendIcon = (p) => (
  <Icon size={16} {...p}>
    <path d="M22 2 11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </Icon>
);
const PencilIcon = (p) => (
  <Icon size={13} {...p}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </Icon>
);
const SpeakerIcon = (p) => (
  <Icon size={13} {...p}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </Icon>
);
const MicIcon = (p) => (
  <Icon size={16} {...p}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="22" />
  </Icon>
);
const StopIcon = (p) => (
  <Icon size={13} {...p}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </Icon>
);
const StopSquareIcon = (p) => (
  <Icon size={14} {...p}>
    <rect x="5" y="5" width="14" height="14" rx="3" />
  </Icon>
);
const CopyIcon = (p) => (
  <Icon size={13} {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon size={13} strokeWidth="2.5" {...p}>
    <polyline points="20 6 9 17 4 12" />
  </Icon>
);
const RegenerateIcon = (p) => (
  <Icon size={13} {...p}>
    <polyline points="1 4 1 10 7 10" />
    <polyline points="23 20 23 14 17 14" />
    <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" />
  </Icon>
);
const MenuIcon = (p) => (
  <Icon size={16} {...p}>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </Icon>
);
const CloseIcon = (p) => (
  <Icon size={13} {...p}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);
const PaperclipIcon = (p) => (
  <Icon size={18} {...p}>
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </Icon>
);
const FolderIcon = (p) => (
  <Icon size={16} {...p}>
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </Icon>
);
const FileIcon = (p) => (
  <Icon size={13} {...p}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </Icon>
);
const ImageIcon = (p) => (
  <Icon size={13} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </Icon>
);
const EyeIcon = (p) => (
  <Icon size={13} {...p}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const CodeIcon = (p) => (
  <Icon size={14} {...p}>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </Icon>
);
const UserIcon = (p) => (
  <Icon size={14} {...p}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Icon>
);

const ThemeIcon = ({ isDark }) =>
  isDark ? (
    <Icon size={17}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </Icon>
  ) : (
    <Icon size={17}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </Icon>
  );

function stripMarkdownForSpeech(text) {
  return text
    .replace(/```[\s\S]*?```/g, " code block. ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\[(.+?)\]\((.+?)\)/g, "$1")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .trim();
}

const CHIPS = ["Who are you?", "What can you help with?", "Tell me something interesting", "Help me write something"];

const MODES = [
  { id: "normal", label: "Normal Mode", icon: normalModeIcon, glow: "#f5b942" },
  { id: "education", label: "Education Mode", icon: educationModeIcon, glow: "#4f8cff" },
  { id: "love", label: "Devil Mode", icon: devilModeIcon, glow: "#c74fff" },
  { id: "developer", label: "Developer Mode", icon: developerModeIcon, glow: "#22c55e" },
];

// Pulls out attachment numbers the user references in a message, e.g.
// "summarize #2", "what's in source 3?", "compare file 1 and file 2".
// Used so a previously uploaded attachment can be pulled back in by number
// instead of re-uploading it (and without re-sending every other file).
function extractReferencedNums(msg) {
  if (!msg) return [];
  const nums = new Set();
  const re = /#(\d+)\b|\b(?:sources?|files?|attachments?)\s*#?(\d+)\b/gi;
  let match;
  while ((match = re.exec(msg))) {
    const n = Number(match[1] || match[2]);
    if (n > 0) nums.add(n);
  }
  return [...nums];
}

export default function App() {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState("");
  const [loadingStage, setLoadingStage] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem("garuda-theme") !== "light"; } catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem("garuda-theme", isDark ? "dark" : "light"); } catch { /* ignore */ }
  }, [isDark]);
  const [showDev, setShowDev] = useState(false);
  const [devTab, setDevTab] = useState("profile");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [mode, setMode] = useState("normal");
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [chatAttachments, setChatAttachments] = useState([]);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [convLoading, setConvLoading] = useState(false);
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 860 : true));
  const closeSidebarOnMobile = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 860) setSidebarOpen(false);
  };
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const modeRef = useRef(null);
  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const attachNumRef = useRef(0);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const discardRecordingRef = useRef(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  const t = isDark ? DARK : LIGHT;
  const activeMode = MODES.find(m => m.id === mode) || MODES[0];

  useEffect(() => {
    if (!session) return;
    listConversations().then(setConversations).catch(() => {});
  }, [session]);

  useEffect(() => {
    if (!modeMenuOpen) return;
    const onDocClick = (e) => {
      if (modeRef.current && !modeRef.current.contains(e.target)) setModeMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [modeMenuOpen]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, loading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [text]);

  const MAX_FILE_SIZE = 200 * 1024;
  const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

  const readFile = (file) => new Promise((resolve) => {
    if (file.type.startsWith("image/")) {
      if (file.size > MAX_IMAGE_SIZE) {
        resolve({ name: file.name, type: "image", error: `Image too large — ${(file.size / (1024 * 1024)).toFixed(1)}MB, limit is 4MB` });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, type: "image", dataUrl: reader.result });
      reader.onerror = () => resolve({ name: file.name, type: "image", error: "Could not read this image" });
      reader.readAsDataURL(file);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      resolve({ name: file.name, type: "text", content: `[File too large to include — ${(file.size / 1024).toFixed(0)}KB, limit is 200KB]` });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: "text", content: reader.result });
    reader.onerror = () => resolve({ name: file.name, type: "text", content: "[Could not read this file]" });
    reader.readAsText(file);
  });

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const results = await Promise.all(files.map(readFile));
    // Give every successfully-read file a stable, chat-unique number so it
    // can be looked up later from the sources panel or referenced inline
    // (e.g. "#3") without re-uploading it.
    const numbered = results.map(r => (r.error ? r : { ...r, num: ++attachNumRef.current }));
    setAttachedFiles(prev => [...prev, ...numbered]);
    setChatAttachments(prev => [...prev, ...numbered.filter(r => !r.error)]);
    e.target.value = "";
  };

  const removeFile = (idx) => {
    const removed = attachedFiles[idx];
    setAttachedFiles(prev => prev.filter((_, i) => i !== idx));
    // Also drop it from the chat's attachment library — it was only added
    // speculatively when picked, and was never actually sent/saved.
    if (removed && removed.num != null) {
      setChatAttachments(prev => prev.filter(a => a.num !== removed.num));
    }
  };

  const startNewChat = () => {
    setActiveConversationId(null);
    setChat([]);
    setText("");
    setAttachedFiles([]);
    setChatAttachments([]);
    setSourcesOpen(false);
    attachNumRef.current = 0;
    setSpeakingIndex(null);
    window.speechSynthesis?.cancel();
  };

  const openConversation = async (conv) => {
    if (loading) return;
    setActiveConversationId(conv.id);
    setMode(conv.mode || "normal");
    setSpeakingIndex(null);
    setSourcesOpen(false);
    window.speechSynthesis?.cancel();
    setConvLoading(true);
    try {
      const msgs = await listMessages(conv.id);
      const chatMsgs = msgs.map(m => ({ type: m.type, text: m.text, files: m.files || [] }));
      setChat(chatMsgs);

      // Rebuild this chat's attachment library from its message history so
      // the source numbers stay stable across reloads/reopens. Supports
      // both the new object-shaped files and older messages that only
      // stored plain filename strings.
      let counter = 0;
      const lib = [];
      for (const m of chatMsgs) {
        for (const f of m.files || []) {
          counter += 1;
          if (f && typeof f === "object") {
            lib.push({ ...f, num: counter });
          } else {
            lib.push({ num: counter, name: String(f), type: "text", legacy: true });
          }
        }
      }
      setChatAttachments(lib);
      setAttachedFiles([]);
      attachNumRef.current = counter;
    } catch {
      setChat([]);
      setChatAttachments([]);
      attachNumRef.current = 0;
    } finally {
      setConvLoading(false);
    }
  };

  const handleToggleStar = async (conv) => {
    const next = !conv.starred;
    setConversations(prev => prev.map(c => (c.id === conv.id ? { ...c, starred: next } : c)));
    try {
      await toggleConversationStar(conv.id, next);
    } catch {
      setConversations(prev => prev.map(c => (c.id === conv.id ? { ...c, starred: !next } : c)));
    }
  };

  const handleDeleteConversation = async (conv) => {
    setConversations(prev => prev.filter(c => c.id !== conv.id));
    if (activeConversationId === conv.id) startNewChat();
    try {
      await deleteConversation(conv.id);
    } catch {}
  };

  const requestReply = async (msg, images, textFiles) => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let res;
    if (images.length > 0) {
      const filesNote = textFiles.length > 0
        ? `\n\nAlso attached (as text/code):\n` + textFiles.map(f => `--- ${f.name} ---\n${f.content}`).join("\n\n")
        : "";
      res = await fetch("https://garud-ai.onrender.com/vision-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ message: msg + filesNote, images }),
        signal: controller.signal,
      });
    } else {
      res = await fetch("https://garud-ai.onrender.com/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          message: msg,
          mode,
          files: textFiles.map(f => ({ name: f.name, content: f.content })),
        }),
        signal: controller.signal,
      });
    }
    if (!res.ok) {
      // The server answered, but with an error. Keep what it said — it now
      // explains the real cause (e.g. "the AI model is no longer available").
      let detail = "";
      try { detail = (await res.json()).error || ""; } catch { /* body wasn't JSON */ }
      const err = new Error(detail || `The server returned an error (${res.status}).`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    return data.reply ?? "Sorry, I didn't get a valid response.";
  };

  // "Couldn't connect at all" and "connected, but the server hit an error" are
  // different problems. Lumping both into "could not reach the server" hid the
  // real cause whenever the backend answered with an error.
  const replyErrorText = (err) =>
    err && err.status
      ? `⚠️ ${String(err.message).slice(0, 300)}`
      : "Could not reach the server. Please try again.";

  const stopGenerating = () => {
    abortControllerRef.current?.abort();
  };

  const startEdit = (i) => {
    if (loading) return; // don't let an edit race an in-flight response
    setEditingIndex(i);
    setEditDraft(chat[i].text);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditDraft("");
  };

  // Editing a message replaces it and everything after it, then resends —
  // same as ChatGPT-style edit. Any images/files the original message had
  // are carried over so you don't have to re-attach them.
  const saveEdit = (i) => {
    const newText = editDraft.trim();
    if (!newText) return;
    const original = chat[i];
    const restoredFiles = [
      ...(original._images || []).map((dataUrl, idx) => ({ name: `image-${idx + 1}`, type: "image", dataUrl })),
      ...(original._textFiles || []).map(f => ({ name: f.name, type: "text", content: f.content })),
    ];
    setChat(prev => prev.slice(0, i));
    setEditingIndex(null);
    setEditDraft("");
    send(newText, restoredFiles);
  };

  const send = async (msgOverride, filesOverride) => {
    const msg = (msgOverride || text).trim();
    const filesToSend = filesOverride || attachedFiles;

    // If the message points at earlier attachments by number (e.g. "#2" or
    // "source 3"), pull just those files back in from this chat's library
    // instead of the user having to re-upload them — and without dragging
    // in every other file that's ever been attached in this chat.
    const alreadyStagedNums = new Set(filesToSend.map(f => f.num).filter(Boolean));
    const referencedNums = extractReferencedNums(msg);
    const referencedFiles = referencedNums
      .filter(n => !alreadyStagedNums.has(n))
      .map(n => chatAttachments.find(a => a.num === n))
      .filter(Boolean);

    const allFilesForRequest = [...filesToSend, ...referencedFiles];
    if (!msg && allFilesForRequest.length === 0) return;
    if (loading) return;

    let convId = activeConversationId;
    if (!convId) {
      try {
        const title = msg ? msg.slice(0, 60) : `Review: ${filesToSend[0]?.name || "files"}`;
        const conv = await createConversation(title, mode);
        convId = conv.id;
        setActiveConversationId(convId);
        setConversations(prev => [conv, ...prev]);
      } catch {}
    }

    const images = allFilesForRequest.filter(f => f.type === "image" && f.dataUrl).map(f => f.dataUrl);
    const textFiles = allFilesForRequest.filter(f => f.type !== "image").map(f => ({ name: f.name, content: f.content }));

    setChat(p => [...p, {
      type: "user",
      text: msg,
      files: filesToSend.map(f => ({ num: f.num, name: f.name, type: f.type })),
      referenced: referencedFiles.map(f => ({ num: f.num, name: f.name })),
      _images: images,
      _textFiles: textFiles,
    }]);
    setText("");
    setAttachedFiles([]);
    setLoading(true);
    if (convId) {
      // Persist the full file objects (not just names) so attachment numbers
      // and content survive a reload and the sources panel stays accurate.
      const filesForDb = filesToSend.map(f => ({ num: f.num, name: f.name, type: f.type, content: f.content, dataUrl: f.dataUrl }));
      saveMessage(convId, "user", msg, filesForDb).catch(() => {});
    }

    // Purely cosmetic progress labels — there's no real streaming/progress
    // signal from the backend, but stepping through a few honest-sounding
    // stages makes the wait feel like something's actually happening instead
    // of a silent spinner. Stops advancing once it reaches the last stage,
    // rather than looping, so it doesn't say "reading attachment" again
    // after it's clearly moved on.
    const stages = images.length > 0
      ? ["Reading image…", "Analyzing content…", "Thinking…", "Formatting reply…"]
      : textFiles.length > 0
      ? ["Reading attachment…", "Extracting text…", "Thinking…", "Formatting reply…"]
      : ["Thinking…", "Formatting reply…"];
    let stageIdx = 0;
    setLoadingStage(stages[0]);
    const stageTimer = setInterval(() => {
      stageIdx = Math.min(stageIdx + 1, stages.length - 1);
      setLoadingStage(stages[stageIdx]);
      if (stageIdx === stages.length - 1) clearInterval(stageTimer);
    }, 1100);

    try {
      const replyText = await requestReply(msg, images, textFiles);
      setChat(p => [...p, { type: "bot", text: replyText }]);
      if (convId) {
        saveMessage(convId, "bot", replyText).catch(() => {});
        setConversations(prev => {
          const now = new Date().toISOString();
          const updated = prev.map(c => (c.id === convId ? { ...c, last_message_at: now } : c));
          return updated.sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
        });
      }
    } catch (err) {
      if (err.name === "AbortError") {
        setChat(p => [...p, { type: "bot", text: "⏹ Generation stopped." }]);
      } else {
        setChat(p => [...p, { type: "bot", text: replyErrorText(err) }]);
      }
    } finally {
      clearInterval(stageTimer);
      setLoadingStage("");
      setLoading(false);
      abortControllerRef.current = null;
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  const regenerate = async (botIndex) => {
    if (loading) return;
    let uIdx = botIndex - 1;
    while (uIdx >= 0 && chat[uIdx].type !== "user") uIdx--;
    if (uIdx < 0) return;
    const userMsg = chat[uIdx];
    const convId = activeConversationId;

    setLoading(true);
    try {
      const replyText = await requestReply(userMsg.text, userMsg._images || [], userMsg._textFiles || []);
      setChat(p => {
        const next = [...p];
        next[botIndex] = { type: "bot", text: replyText };
        return next;
      });
      if (convId) saveMessage(convId, "bot", replyText).catch(() => {});
    } catch (err) {
      if (err.name !== "AbortError") {
        setChat(p => {
          const next = [...p];
          next[botIndex] = { type: "bot", text: replyErrorText(err) };
          return next;
        });
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  const copyMessage = async (index, rawText) => {
    try {
      await navigator.clipboard.writeText(rawText);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(i => (i === index ? null : i)), 1500);
    } catch {}
  };

  const toggleSpeak = (index, rawText) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech isn't supported in this browser.");
      return;
    }
    const synth = window.speechSynthesis;
    if (speakingIndex === index) {
      synth.cancel();
      setSpeakingIndex(null);
      return;
    }
    synth.cancel();
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(rawText));
      utterance.rate = 1;
      utterance.pitch = 1;
      synth.speak(utterance);
      setSpeakingIndex(index);

      const keepAlive = setInterval(() => {
        if (!synth.speaking) { clearInterval(keepAlive); return; }
        synth.pause();
        synth.resume();
      }, 10000);
      utterance.onend = () => { clearInterval(keepAlive); setSpeakingIndex(null); };
      utterance.onerror = () => { clearInterval(keepAlive); setSpeakingIndex(null); };
    }, 60);
  };

  // ---- Voice input: record in the browser, transcribe on the backend ----
  const MAX_RECORD_SECONDS = 120;

  const pickRecorderMimeType = () => {
    if (typeof MediaRecorder === "undefined") return "";
    // Chrome/Edge/Firefox record webm or ogg, Safari records mp4 — all of
    // which Groq's Whisper accepts.
    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
    return candidates.find(type => MediaRecorder.isTypeSupported(type)) || "";
  };

  const releaseMic = () => {
    clearInterval(recordTimerRef.current);
    recordTimerRef.current = null;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
  };

  const formatRecordTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const transcribeBlob = async (blob, mimeType) => {
    setTranscribing(true);
    try {
      const ext = mimeType.includes("mp4") ? "mp4" : mimeType.includes("ogg") ? "ogg" : "webm";
      const form = new FormData();
      form.append("audio", blob, `recording.${ext}`);

      let res;
      try {
        // No Content-Type header here on purpose — the browser has to set it
        // itself so the multipart boundary is included.
        res = await fetch("https://garud-ai.onrender.com/transcribe", {
          method: "POST",
          headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
          body: form,
        });
      } catch {
        setMicError("Couldn't reach the server. Please try again.");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMicError(data.error || "Transcription failed. Please try again.");
        return;
      }
      const spoken = (data.text || "").trim();
      if (!spoken) {
        setMicError("I couldn't hear anything — try again a bit closer to the mic.");
        return;
      }
      // Drop the words into the box like typed text (after anything already
      // there) so they can be fixed up before sending.
      setText(prev => (prev.trim() ? `${prev.replace(/\s+$/, "")} ${spoken}` : spoken));
      setTimeout(() => textareaRef.current?.focus(), 50);
    } finally {
      setTranscribing(false);
    }
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  };

  const startRecording = async () => {
    if (recording || transcribing || loading) return;
    setMicError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicError("Voice input isn't supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickRecorderMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      discardRecordingRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        releaseMic();
        setRecording(false);
        if (discardRecordingRef.current) return;
        transcribeBlob(blob, type);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);

      let elapsed = 0;
      recordTimerRef.current = setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        if (elapsed >= MAX_RECORD_SECONDS) stopRecording(); // safety cap
      }, 1000);
    } catch (err) {
      releaseMic();
      if (err?.name === "NotAllowedError" || err?.name === "SecurityError") {
        setMicError("Microphone access is blocked. Allow it in your browser's address bar, then try again.");
      } else if (err?.name === "NotFoundError") {
        setMicError("No microphone was found on this device.");
      } else {
        setMicError("Couldn't start the microphone.");
      }
    }
  };

  const toggleRecording = () => (recording ? stopRecording() : startRecording());

  // Auto-hide the error banner, and make sure the mic is released if the
  // component unmounts (e.g. sign-out) while recording.
  useEffect(() => {
    if (!micError) return;
    const id = setTimeout(() => setMicError(""), 5000);
    return () => clearTimeout(id);
  }, [micError]);

  useEffect(() => () => {
    discardRecordingRef.current = true;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    releaseMic();
  }, []);

  const voiceBusy = recording || transcribing;

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!voiceBusy) send(); } };
  const hasText = text.trim().length > 0 || attachedFiles.length > 0;
  const handleSignOut = async () => {
    setShowAccount(false);
    window.speechSynthesis?.cancel();
    setSpeakingIndex(null);
    await supabase.auth.signOut();
    setChat([]);
    setConversations([]);
    setActiveConversationId(null);
    setShowStarredOnly(false);
  };
  const initial = (session?.user?.email || "?").charAt(0).toUpperCase();

  if (!authChecked) {
    return (
      <div className="splash">
        <style>{buildCSS(t)}</style>
        <img className="splash-eagle" src={garudaLogo} alt="Garuda AI" />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen t={t} isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} />;
  }

  return (
    <>
      <style>{buildCSS(t)}</style>

      {showDev && (
        <div className="modal-overlay" onClick={() => setShowDev(false)}>
          <div className={`modal ${devTab === "code" ? "wide" : ""}`} onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowDev(false)} type="button" aria-label="Close"><CloseIcon /></button>
            <img className="modal-eagle" src={garudaLogo} alt="Garuda AI" />
            <div className="modal-name">Ritesh Sharma</div>
            <div className="modal-label">Developer · Garuda AI</div>

            <div className="modal-tabs">
              <button className={`modal-tab ${devTab === "profile" ? "active" : ""}`} onClick={() => setDevTab("profile")} type="button">
                <UserIcon /> Profile
              </button>
              <button className={`modal-tab ${devTab === "code" ? "active" : ""}`} onClick={() => setDevTab("code")} type="button">
                <CodeIcon /> Code Helper
              </button>
            </div>

            {devTab === "profile" ? (
              <>
                <div className="modal-links">
                  <a className="modal-insta" href="https://instagram.com/ritesh.jns" target="_blank" rel="noopener noreferrer">
                    <div className="insta-icon">
                      <svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    </div>
                    @ritesh.jns
                  </a>
                  <a className="modal-insta" href="https://github.com/ritesh8380/Garud_AI" target="_blank" rel="noopener noreferrer">
                    <div className="insta-icon" style={{ background: t.text, borderRadius: "50%" }}>
                      <svg viewBox="0 0 24 24" fill={t.bg}><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.333-1.755-1.333-1.755-1.09-.744.083-.729.083-.729 1.205.084 1.84 1.236 1.84 1.236 1.07 1.834 2.809 1.304 3.495.997.108-.775.42-1.305.763-1.605-2.665-.303-5.466-1.334-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.435.375.81 1.11.81 2.235 0 1.615-.015 2.915-.015 3.31 0 .32.21.695.825.575C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                    </div>
                    View source
                  </a>
                </div>
                <div className="modal-built">Built with 🦅 and precision</div>
              </>
            ) : (
              <DevCodeHelper t={t} />
            )}
          </div>
        </div>
      )}

      {sourcesOpen && (
        <div className="modal-overlay" onClick={() => setSourcesOpen(false)}>
          <div className="modal sources-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSourcesOpen(false)} type="button" aria-label="Close"><CloseIcon /></button>
            <div className="sources-modal-title">Attachments in this chat</div>
            <div className="sources-modal-sub">Tap a card to preview it large, or "Use" to reference it by number.</div>
            {chatAttachments.length === 0 ? (
              <div className="sources-empty">No files attached yet.</div>
            ) : (
              <div className="attachments-grid">
                {chatAttachments.map(a => (
                  <div
                    key={a.num}
                    className="attachment-card"
                    onClick={() => setPreviewAttachment(a)}
                    title={`Preview ${a.name}`}
                  >
                    <span className="source-num-badge">#{a.num}</span>
                    <div className="attachment-thumb">
                      {a.type === "image" && a.dataUrl ? (
                        <img src={a.dataUrl} alt={a.name} />
                      ) : (
                        <>
                          {a.content && (
                            <span className="attachment-thumb-snippet">{a.content.slice(0, 400)}</span>
                          )}
                          <span className="attachment-thumb-icon">
                            {a.type === "image" ? <ImageIcon size={28} /> : <FileIcon size={28} />}
                          </span>
                        </>
                      )}
                      <div className="attachment-preview-hint"><EyeIcon /> Preview</div>
                    </div>
                    <div className="attachment-card-body">
                      <div className="attachment-card-name">{a.name}</div>
                      <div className="attachment-card-meta">{a.type === "image" ? "Image" : a.legacy ? "Older attachment" : "Text / code"}</div>
                      <button
                        type="button"
                        className="attachment-use-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setText(prev => (prev.trim() ? prev.trimEnd() + ` #${a.num} ` : `#${a.num} `));
                          setSourcesOpen(false);
                          textareaRef.current?.focus();
                        }}
                      >
                        Use #{a.num}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="sources-modal-hint">
              Type <code>#2</code> (or "source 2") in your message to ask about that file directly — no need to re-upload it.
            </div>
          </div>
        </div>
      )}

      {previewAttachment && (
        <div className="modal-overlay preview-modal-overlay" onClick={() => setPreviewAttachment(null)}>
          <div className="modal preview-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setPreviewAttachment(null)} type="button" aria-label="Close"><CloseIcon /></button>
            <div className="preview-modal-head">
              <span className="source-num-badge" style={{ position: "static" }}>#{previewAttachment.num}</span>
              <span className="preview-modal-name">{previewAttachment.name}</span>
            </div>
            <div className="preview-modal-body">
              {previewAttachment.type === "image" && previewAttachment.dataUrl ? (
                <img src={previewAttachment.dataUrl} alt={previewAttachment.name} />
              ) : previewAttachment.content ? (
                <pre>{previewAttachment.content}</pre>
              ) : (
                <div className="sources-empty">
                  {previewAttachment.legacy
                    ? "This file was attached before previews were saved, so its content isn't available anymore."
                    : "No preview available for this file."}
                </div>
              )}
            </div>
            <div className="preview-modal-footer">
              <button
                type="button"
                className="attachment-use-btn"
                onClick={() => {
                  setText(prev => (prev.trim() ? prev.trimEnd() + ` #${previewAttachment.num} ` : `#${previewAttachment.num} `));
                  setPreviewAttachment(null);
                  setSourcesOpen(false);
                  textareaRef.current?.focus();
                }}
              >
                Use #{previewAttachment.num} in message
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="app-layout">
        {sidebarOpen && (
          <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
        )}
        <Sidebar
          t={t}
          conversations={conversations}
          activeId={activeConversationId}
          onSelect={(c) => { openConversation(c); closeSidebarOnMobile(); }}
          onNew={() => { startNewChat(); closeSidebarOnMobile(); }}
          onToggleStar={handleToggleStar}
          onDelete={handleDeleteConversation}
          showStarredOnly={showStarredOnly}
          onToggleStarredFilter={() => setShowStarredOnly(v => !v)}
          open={sidebarOpen}
        />
        <div className="shell">
        <div className="topbar">
          <div className="brand">
            <button className="icon-btn sidebar-toggle-btn" onClick={() => setSidebarOpen(v => !v)} title="Toggle sidebar" aria-label="Toggle sidebar" type="button"><MenuIcon /></button>
            <img className="brand-icon" src={garudaLogo} alt="Garuda AI" />
            <span className="brand-name">Garuda AI</span>
          </div>
          <div className="topbar-right">
            <div className="status-badge">
              <span className={`sdot ${isOnline ? "online" : "offline"}`} />
              <span className="status-label">{isOnline ? "online" : "offline"}</span>
            </div>
            <button className="theme-round-btn" type="button" onClick={() => setIsDark(d => !d)} aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"} title={isDark ? "Light mode" : "Dark mode"}><ThemeIcon isDark={isDark} /></button>
            <button className="dev-btn" onClick={() => setShowDev(true)} type="button"><CodeIcon /> Developer</button>
            <button className="avatar-btn" onClick={() => setShowAccount(v => !v)} type="button">{initial}</button>
            {showAccount && (
              <div className="account-menu" onMouseLeave={() => setShowAccount(false)}>
                <div className="account-email">{session.user.email}</div>
                <button className="account-signout" onClick={handleSignOut} type="button">Sign out</button>
              </div>
            )}
          </div>
        </div>

        <div className="conversation">
          {convLoading && (
            <div className="welcome">
              <img className="welcome-eagle" src={garudaLogo} alt="Garuda AI" />
              <div className="welcome-sub">Loading conversation…</div>
            </div>
          )}
          {!convLoading && chat.length === 0 && (
            <div className="welcome">
              <img className="welcome-eagle" src={garudaLogo} alt="Garuda AI" />
              <div className="welcome-title">What can I help with?</div>
              <div className="welcome-sub">Garuda AI is ready — ask me anything.</div>
              <div className="chips">
                {CHIPS.map(c => <button key={c} className="chip" onClick={() => send(c)} type="button">{c}</button>)}
              </div>
            </div>
          )}

          {chat.map((m, i) => (
            <div key={i} className={`msg-block ${m.type}`} style={{ animationDelay: `${Math.min(i, 4) * 0.03}s` }}>
              {m.type === "user" ? (
                editingIndex === i ? (
                  <div className="user-edit-wrap">
                    <textarea
                      className="user-edit-textarea"
                      value={editDraft}
                      onChange={e => setEditDraft(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveEdit(i); }
                        if (e.key === "Escape") cancelEdit();
                      }}
                      autoFocus
                      rows={Math.min(10, Math.max(1, editDraft.split("\n").length))}
                    />
                    <div className="user-edit-actions">
                      <button className="user-edit-btn cancel" onClick={cancelEdit} type="button">Cancel</button>
                      <button className="user-edit-btn save" onClick={() => saveEdit(i)} type="button" disabled={!editDraft.trim()}>
                        Save &amp; submit
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="user-pill-row">
                    <button className="user-edit-toggle" onClick={() => startEdit(i)} title="Edit message" aria-label="Edit message" type="button">
                      <PencilIcon />
                    </button>
                    <div className="user-pill">
                      {m.text}
                      {m.files?.length > 0 && (
                        <div className="msg-file-chips">
                          {m.files.map((f, fi) => {
                            const obj = typeof f === "string" ? { name: f } : f;
                            return (
                              <span key={fi} className="msg-file-chip">
                                {obj.num != null && <span className="source-num-badge">#{obj.num}</span>}
                                {obj.type === "image" ? <ImageIcon size={12} /> : <FileIcon size={12} />} {obj.name}
                              </span>
                            );
                          })}
                        </div>
                      )}
                      {m.referenced?.length > 0 && (
                        <div className="msg-referenced">
                          ↩ referenced {m.referenced.map(r => `#${r.num}`).join(", ")}
                        </div>
                      )}
                    </div>
                  </div>
                )
              ) : (
                <>
                  <div className="bot-avatar"><img src={garudaLogo} alt="" /></div>
                  <div className="bot-wrap">
                    <div className="bot-content"><FormattedMessage text={m.text} /></div>
                    <div className="msg-actions">
                      <button
                        className={`speak-btn ${speakingIndex === i ? "speaking" : ""}`}
                        onClick={() => toggleSpeak(i, m.text)}
                        title={speakingIndex === i ? "Stop reading" : "Read aloud"}
                        aria-label={speakingIndex === i ? "Stop reading" : "Read aloud"}
                        type="button"
                      >
                        {speakingIndex === i ? <StopIcon /> : <SpeakerIcon />}
                      </button>
                      <button
                        className={`speak-btn ${copiedIndex === i ? "speaking" : ""}`}
                        onClick={() => copyMessage(i, m.text)}
                        title={copiedIndex === i ? "Copied" : "Copy reply"}
                        aria-label={copiedIndex === i ? "Copied" : "Copy reply"}
                        type="button"
                      >
                        {copiedIndex === i ? <CheckIcon /> : <CopyIcon />}
                      </button>
                      <button
                        className="speak-btn"
                        onClick={() => regenerate(i)}
                        title="Regenerate reply"
                        aria-label="Regenerate reply"
                        type="button"
                        disabled={loading}
                      >
                        <RegenerateIcon />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}

          {loading && (
            <div className="typing-block">
              <div className="bot-avatar"><img src={garudaLogo} alt="" /></div>
              <div className="typing-stage-wrap">
                <span key={loadingStage} className="typing-stage-text">{loadingStage}</span>
                <div className="typing-dots">
                  <div className="dot"/><div className="dot"/><div className="dot"/>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        <div className="input-wrapper">
          {attachedFiles.length > 0 && (
            <div className="file-chips">
              {attachedFiles.map((f, i) => (
                <div key={i} className="file-chip">
                  {f.num != null && !f.error && <span className="source-num-badge">#{f.num}</span>}
                  {f.type === "image" && f.dataUrl ? (
                    <img src={f.dataUrl} alt="" className="file-chip-thumb" />
                  ) : (
                    <span style={{ display: "flex" }}>{f.type === "image" ? <ImageIcon size={14} /> : <FileIcon size={14} />}</span>
                  )}
                  <span className="file-chip-name">{f.error || f.name}</span>
                  <button type="button" className="file-chip-remove" onClick={() => removeFile(i)} aria-label="Remove file"><CloseIcon size={11} /></button>
                </div>
              ))}
            </div>
          )}
          {micError && <div className="mic-error" role="alert">{micError}</div>}
          <div className="input-box" ref={modeRef}>
            {modeMenuOpen && (
              <div className="mode-row">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mode-row-item ${mode === m.id ? "active" : ""}`}
                    style={{ "--glow": m.glow }}
                    onClick={() => { setMode(m.id); setModeMenuOpen(false); }}
                  >
                    <img className="mode-row-icon" src={m.icon} alt="" draggable={false} />
                    <span className="mode-row-label">{m.label}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="mode-toggle-wrap">
              <button
                type="button"
                className={`mode-toggle-btn ${modeMenuOpen ? "open" : ""}`}
                style={{ "--glow": activeMode.glow }}
                onClick={() => setModeMenuOpen(v => !v)}
                title={`Mode: ${activeMode.label} — tap to switch`}
                aria-label={`Mode: ${activeMode.label}. Tap to switch`}
              >
                <img className="mode-toggle-icon" src={activeMode.icon} alt="" draggable={false} />
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.txt,.java,.c,.cpp,.go,.rb,.php,.sql,.yaml,.yml,.png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.csv,.xlsx"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="attach-btn"
              title="Attach files"
              aria-label="Attach files"
              onClick={() => fileInputRef.current?.click()}
            >
              <PaperclipIcon />
            </button>
            <button
              type="button"
              className="sources-btn"
              title="Attachments in this chat"
              aria-label="Attachments in this chat"
              onClick={() => setSourcesOpen(true)}
              disabled={chatAttachments.length === 0}
            >
              <FolderIcon />
              {chatAttachments.length > 0 && <span className="sources-count">{chatAttachments.length}</span>}
            </button>
            <textarea
              ref={textareaRef} rows={1} value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKey}
              placeholder={
                recording ? "Listening… tap the mic again when you're done"
                : transcribing ? "Turning your voice into text…"
                : mode === "developer" ? "Paste code or attach files to review…" : "Message Garuda AI"
              }
              disabled={loading} autoFocus
            />
            <button
              type="button"
              className={`mic-btn ${recording ? "recording" : ""}`}
              onClick={toggleRecording}
              disabled={loading || transcribing}
              title={recording ? "Stop recording" : transcribing ? "Transcribing…" : "Speak your message"}
              aria-label={recording ? "Stop recording" : "Speak your message"}
            >
              {transcribing ? (
                <span className="mic-spinner" />
              ) : recording ? (
                <>
                  <span className="mic-rec-dot" />
                  <span>{formatRecordTime(recordSeconds)}</span>
                </>
              ) : (
                <MicIcon />
              )}
            </button>
            <button
              className={`send-btn ${loading ? "stop-mode" : ""}`}
              onClick={() => (loading ? stopGenerating() : send())}
              disabled={!loading && (!hasText || voiceBusy)}
              title={loading ? "Stop generating" : "Send"}
              aria-label={loading ? "Stop generating" : "Send"}
              type="button"
            >
              {loading ? <StopSquareIcon /> : <SendIcon />}
            </button>
          </div>
          <div className="hint">Garuda AI · garud-ai.onrender.com · Shift+Enter for new line</div>
        </div>
        </div>
      </div>
    </>
  );
}