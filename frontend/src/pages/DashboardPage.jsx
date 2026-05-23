import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { meetingService } from '@/services/meetingService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Video, Calendar, Users, Clock, Plus, Play } from 'lucide-react';
import { format } from 'date-fns';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: meetings, isLoading } = useQuery(
    ['meetings'],
    () => meetingService.getMeetings(),
    {
      enabled: !!user,
    }
  );

  const upcomingMeetings = meetings?.filter(meeting => 
    meeting.status === 'scheduled' && new Date(meeting.scheduledAt) > new Date()
  ) || [];

  const recentMeetings = meetings?.filter(meeting => 
    meeting.status === 'ended' || new Date(meeting.scheduledAt) <= new Date()
  ) || [];

  const stats = {
    total: meetings?.length || 0,
    upcoming: upcomingMeetings.length,
    completed: recentMeetings.filter(m => m.status === 'ended').length,
  };

  const createMeeting = () => {
    navigate('/meetings/new');
  };

  const joinMeeting = () => {
    navigate('/meetings/join');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Hey {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-2 max-w-xl text-slate-600">
            Your rooms, your rhythm — jump in or spin up something new.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Meetings</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Video className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Upcoming</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.upcoming}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Now</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {meetings?.filter(m => m.status === 'active').length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={createMeeting}
              className="flex items-center justify-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create New Meeting
            </Button>
            <Button
              variant="outline"
              onClick={joinMeeting}
              className="flex items-center justify-center"
            >
              <Play className="h-5 w-5 mr-2" />
              Join Meeting
            </Button>
          </div>
        </div>

        {/* Upcoming Meetings */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Upcoming Meetings</h2>
            <Link
              to="/meetings"
              className="text-primary-600 hover:text-primary-500 text-sm font-medium"
            >
              View All
            </Link>
          </div>
          
          {upcomingMeetings.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming meetings</h3>
                <p className="text-gray-600 mb-4">Create your first meeting to get started</p>
                <Button onClick={createMeeting}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Meeting
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingMeetings.slice(0, 6).map(meeting => (
                <Card key={meeting._id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{meeting.title}</CardTitle>
                    <CardDescription>
                      {format(new Date(meeting.scheduledAt), 'MMM dd, yyyy at h:mm a')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="h-4 w-4 mr-1" />
                        {meeting.participants?.length ?? 0} participants
                      </div>
                      <Link
                        to={`/meeting/${meeting._id}`}
                        className="text-primary-600 hover:text-primary-500 text-sm font-medium"
                      >
                        Join
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Meetings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Meetings</h2>
            <Link
              to="/meetings"
              className="text-primary-600 hover:text-primary-500 text-sm font-medium"
            >
              View All
            </Link>
          </div>
          
          {recentMeetings.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No recent meetings</h3>
                <p className="text-gray-600">Your meeting history will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentMeetings.slice(0, 6).map(meeting => (
                <Card key={meeting._id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{meeting.title}</CardTitle>
                    <CardDescription>
                      {format(new Date(meeting.scheduledAt), 'MMM dd, yyyy at h:mm a')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="h-4 w-4 mr-1" />
                        {meeting.participants?.length ?? 0} participants
                      </div>
                      <span className={`text-sm font-medium ${
                        meeting.status === 'ended' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {meeting.status === 'ended' ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
