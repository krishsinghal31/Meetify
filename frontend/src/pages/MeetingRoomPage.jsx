import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useMeetingStore } from '@/store/meetingStore';
import { useAuthStore } from '@/store/authStore';
import { meetingService } from '@/services/meetingService';
import { socketService } from '@/services/socketService';
import Button from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  ScreenShare, 
  Monitor, 
  MessageSquare, 
  Users, 
  PhoneOff,
  Circle,
  Lock,
  Settings,
  X,
  Share2,
  Copy,
  Mail
} from 'lucide-react';

const MeetingRoomPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { 
    participants, 
    messages, 
    isRecording, 
    setParticipants, 
    addParticipant, 
    removeParticipant, 
    addMessage 
  } = useMeetingStore();

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [showInviteMenu, setShowInviteMenu] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const { data: meeting, isLoading } = useQuery(
    ['meeting', id],
    () => meetingService.getMeeting(id),
    {
      enabled: !!id,
    }
  );

  const shareUrl = `${window.location.origin}/meetings/join?code=${meeting?.meetingCode}`;

  const copyToClipboard = (text, successMsg) => {
    navigator.clipboard.writeText(text);
    toast.success(successMsg || 'Copied to clipboard!');
  };

  const inviteMessage = `Hey! Join my Meetify session:\n\nLink: ${shareUrl}\nMeeting Code: ${meeting?.meetingCode}`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(inviteMessage)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(`Join my Meetify Session: ${meeting?.title || 'Video Call'}`)}&body=${encodeURIComponent(inviteMessage)}`;
  const smsUrl = `sms:?&body=${encodeURIComponent(inviteMessage)}`;

  useEffect(() => {
    if (meeting?.participants) {
      setParticipants(meeting.participants);
    }
  }, [meeting, setParticipants]);

  useEffect(() => {
    if (user && id) {
      socketService.connect(user._id);
      socketService.joinMeeting(id);

      socketService.on('user:joined', (data) => {
        addParticipant(data.user);
      });

      socketService.on('user:left', (data) => {
        removeParticipant(data.userId);
      });

      socketService.on('message:new', (data) => {
        addMessage(data.message);
      });

      return () => {
        socketService.leaveMeeting();
        socketService.disconnect();
      };
    }
  }, [user, id, addParticipant, removeParticipant, addMessage]);

  useEffect(() => {
    let cancelled = false;

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        setLocalStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
      }
    };

    startVideo();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoOn;
        setIsVideoOn(!isVideoOn);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isAudioOn;
        setIsAudioOn(!isAudioOn);
      }
    }
  };

  const leaveMeeting = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    navigate('/dashboard');
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        setIsScreenSharing(true);
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
        };
      } catch (error) {
        console.error('Error sharing screen:', error);
      }
    } else {
      setIsScreenSharing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Meeting not found</h2>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden">
      {/* Meeting Header */}
      <div className="absolute top-0 left-0 right-0 z-40 bg-gradient-to-b from-gray-900/95 to-transparent backdrop-blur-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <Video className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-white">{meeting.title}</h1>
                  <div className="flex items-center space-x-3 text-sm text-gray-400">
                    {meeting.waitingRoomEnabled && (
                      <div className="flex items-center space-x-1">
                        <Lock className="h-3 w-3" />
                        <span>Private</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-1">
                      <Users className="h-3 w-3" />
                      <span>{participants.length} participants</span>
                    </div>
                    {isRecording && (
                      <div className="flex items-center space-x-1 text-red-400">
                        <Circle className="h-3 w-3 fill-current animate-pulse" />
                        <span>Recording</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400 font-mono">
                {new Date().toLocaleTimeString()}
              </div>

              {/* Share/Invite Dropdown */}
              <div className="relative">
                <button 
                  onClick={() => setShowInviteMenu(!showInviteMenu)}
                  className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-blue-500/25 active:scale-95 animate-pulse-subtle"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Invite</span>
                </button>

                {showInviteMenu && (
                  <div className="absolute right-0 mt-2 w-72 bg-slate-900/95 border border-slate-700/50 rounded-xl p-4 shadow-2xl backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                      <span className="font-semibold text-sm text-slate-200">Invite Participants</span>
                      <button 
                        onClick={() => setShowInviteMenu(false)}
                        className="text-slate-400 hover:text-white transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      {/* Meeting Code */}
                      <div>
                        <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Meeting Code</span>
                        <div className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-lg p-2 font-mono text-sm text-cyan-400">
                          <span>{meeting.meetingCode}</span>
                          <button 
                            onClick={() => copyToClipboard(meeting.meetingCode, 'Code copied!')}
                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-all active:scale-90"
                            title="Copy code"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Meeting Link */}
                      <div>
                        <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Meeting Link</span>
                        <div className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-300">
                          <span className="truncate mr-2 font-mono">{shareUrl}</span>
                          <button 
                            onClick={() => copyToClipboard(shareUrl, 'Link copied!')}
                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-all active:scale-90"
                            title="Copy link"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Share buttons */}
                      <div className="border-t border-slate-800 pt-3">
                        <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Direct Share</span>
                        <div className="grid grid-cols-3 gap-2">
                          {/* WhatsApp */}
                          <a 
                            href={whatsappUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex flex-col items-center justify-center py-2 bg-green-600/10 hover:bg-green-600/20 border border-green-500/20 hover:border-green-500/40 rounded-xl text-green-400 transition-all hover:scale-[1.03] active:scale-95"
                          >
                            <svg className="h-4 w-4 mb-1 text-green-400 fill-current" viewBox="0 0 24 24">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.579 2.028 14.108.979 11.999.979 6.562.979 2.14 5.348 2.137 10.778c-.001 1.632.499 3.224 1.447 4.807L2.6 20.6l5.127-1.344zM16.59 13.9c-.255-.127-1.51-.745-1.745-.829-.233-.085-.403-.127-.57.128-.168.254-.652.829-.797.994-.147.165-.293.185-.548.058-.254-.127-1.075-.396-2.048-1.265-.757-.675-1.269-1.512-1.417-1.766-.148-.255-.016-.393.111-.52.114-.115.255-.3.383-.45.127-.15.17-.256.255-.426.085-.17.043-.32-.021-.448-.064-.128-.57-1.37-.782-1.884-.207-.497-.417-.43-.57-.437-.147-.007-.318-.008-.488-.008-.17 0-.447.064-.68.32-.233.255-.892.871-.892 2.126 0 1.254.912 2.464 1.04 2.634.127.17 1.795 2.741 4.348 3.843.607.262 1.08.419 1.45.537.61.194 1.164.167 1.602.102.489-.072 1.51-.617 1.722-1.213.212-.596.212-1.106.148-1.213-.063-.106-.233-.17-.488-.297z"/>
                            </svg>
                            <span className="text-[10px] font-medium">WhatsApp</span>
                          </a>

                          {/* Email */}
                          <a 
                            href={emailUrl}
                            className="flex flex-col items-center justify-center py-2 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 hover:border-blue-500/40 rounded-xl text-blue-400 transition-all hover:scale-[1.03] active:scale-95"
                          >
                            <Mail className="h-4 w-4 mb-1" />
                            <span className="text-[10px] font-medium">Email</span>
                          </a>

                          {/* SMS */}
                          <a 
                            href={smsUrl}
                            className="flex flex-col items-center justify-center py-2 bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-500/20 hover:border-cyan-500/40 rounded-xl text-cyan-400 transition-all hover:scale-[1.03] active:scale-95"
                          >
                            <MessageSquare className="h-4 w-4 mb-1" />
                            <span className="text-[10px] font-medium">SMS</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-screen pt-20">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative bg-gray-900">
            {/* Main Video */}
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            
            {!isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                <div className="text-center">
                  <div className="w-32 h-32 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-gray-700">
                    <VideoOff className="h-16 w-16 text-gray-500" />
                  </div>
                  <p className="text-gray-400 text-lg font-medium">Your camera is off</p>
                  <p className="text-gray-500 text-sm mt-2">Others can't see you</p>
                </div>
              </div>
            )}

            {/* Participant Videos Grid */}
            {participants.length > 0 && (
              <div className="absolute bottom-24 right-6 grid grid-cols-2 gap-3">
                {participants.slice(0, 4).map((participant, index) => (
                  <div 
                    key={participant.user._id} 
                    className="w-40 h-30 bg-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-2xl hover:border-blue-500/50 transition-all duration-300 hover:scale-105"
                  >
                    <div className="relative h-full">
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-2 border border-gray-600">
                            <span className="text-sm font-semibold text-gray-300">
                              {participant.user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 truncate px-2">
                            {participant.user.name}
                          </p>
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-gray-400">Active</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Meeting Info Overlay */}
            <div className="absolute top-6 left-6 bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Meeting in progress</span>
              </div>
            </div>
          </div>

          {/* Modern Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent">
            <div className="px-6 py-6">
              <div className="flex items-center justify-center space-x-4">
                {/* Microphone Button */}
                <button
                  onClick={toggleAudio}
                  type="button"
                  className={`relative p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                    isAudioOn 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30'
                  }`}
                >
                  {isAudioOn ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
                </button>

                {/* Video Button */}
                <button
                  onClick={toggleVideo}
                  type="button"
                  className={`relative p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                    isVideoOn 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30'
                  }`}
                >
                  {isVideoOn ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
                </button>

                {/* Screen Share Button */}
                <button
                  onClick={toggleScreenShare}
                  type="button"
                  className={`relative p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                    isScreenSharing 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30' 
                      : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
                >
                  {isScreenSharing ? <Monitor className="h-6 w-6" /> : <ScreenShare className="h-6 w-6" />}
                </button>

                {/* Chat Button */}
                <button
                  onClick={() => setShowChat(!showChat)}
                  type="button"
                  className={`relative p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                    showChat 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30' 
                      : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
                >
                  <MessageSquare className="h-6 w-6" />
                  {messages.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {messages.length}
                    </span>
                  )}
                </button>

                {/* Participants Button */}
                <button
                  onClick={() => setShowParticipants(!showParticipants)}
                  type="button"
                  className={`relative p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                    showParticipants 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30' 
                      : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
                >
                  <Users className="h-6 w-6" />
                  {participants.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {participants.length}
                    </span>
                  )}
                </button>

                {/* Leave Meeting Button */}
                <button
                  onClick={leaveMeeting}
                  type="button"
                  className="relative p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all duration-300 transform hover:scale-110 shadow-lg shadow-red-600/30"
                >
                  <PhoneOff className="h-6 w-6" />
                </button>
              </div>

              {/* Meeting Controls Info */}
              <div className="flex justify-center mt-4 space-x-6 text-xs text-gray-500">
                <span>Press Space to mute/unmute</span>
                <span>•</span>
                <span>Press Alt+V to toggle video</span>
                <span>•</span>
                <span>Press Alt+S to share screen</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modern Side Panel */}
        {(showChat || showParticipants) && (
          <div className="w-96 bg-gray-900 border-l border-gray-800 flex flex-col">
            {showChat && (
              <>
                <div className="p-4 border-b border-gray-800 bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white flex items-center space-x-2">
                      <MessageSquare className="h-5 w-5" />
                      <span>Chat</span>
                    </h3>
                    <button 
                      onClick={() => setShowChat(false)}
                      className="p-1 hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5 text-gray-400" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  {messages.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500">No messages yet</p>
                      <p className="text-gray-600 text-sm mt-1">Start the conversation</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map(message => (
                        <div key={message._id} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-white">
                                  {message.sender?.name?.charAt(0)?.toUpperCase() ?? '?'}
                                </span>
                              </div>
                              <span className="font-medium text-sm text-white">{message.sender?.name ?? 'Someone'}</span>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-300">{message.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Message Input */}
                <div className="p-4 border-t border-gray-800">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                    <button className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                      <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}

            {showParticipants && (
              <>
                <div className="p-4 border-b border-gray-800 bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>Participants ({participants.length})</span>
                    </h3>
                    <button 
                      onClick={() => setShowParticipants(false)}
                      className="p-1 hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5 text-gray-400" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  {participants.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500">No participants yet</p>
                      <p className="text-gray-600 text-sm mt-1">Waiting for others to join</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {participants.map(participant => (
                        <div key={participant.user._id} className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg border border-gray-700">
                          <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {participant.user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-white">{participant.user.name}</p>
                            <p className="text-xs text-gray-400">{participant.role || 'Participant'}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Mic className="h-4 w-4 text-green-500" />
                            <Video className="h-4 w-4 text-green-500" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingRoomPage;
