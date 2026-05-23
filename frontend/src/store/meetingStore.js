import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useMeetingStore = create(
  persist(
    (set, get) => ({
      currentMeeting: null,
      participants: [],
      messages: [],
      isRecording: false,
      isScreenSharing: false,
      
      setCurrentMeeting: (meeting) => {
        set({ currentMeeting: meeting });
      },
      
      setParticipants: (participants) => {
        set({ participants });
      },
      
      addParticipant: (participant) => {
        set((state) => ({
          participants: [...state.participants, participant],
        }));
      },
      
      removeParticipant: (userId) => {
        set((state) => ({
          participants: state.participants.filter(
            (p) => String(p.user?._id ?? p.user) !== String(userId)
          ),
        }));
      },
      
      addMessage: (message) => {
        set((state) => ({
          messages: [...state.messages, message],
        }));
      },
      
      setRecording: (isRecording) => {
        set({ isRecording });
      },
      
      setScreenSharing: (isScreenSharing) => {
        set({ isScreenSharing });
      },
      
      clearMeetingState: () => {
        set({
          currentMeeting: null,
          participants: [],
          messages: [],
          isRecording: false,
          isScreenSharing: false,
        });
      },
    }),
    {
      name: 'meeting-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export { useMeetingStore };
