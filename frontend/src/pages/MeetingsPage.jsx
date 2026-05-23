import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { meetingService } from '@/services/meetingService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Video, Calendar, Users, Clock, Search, Plus, Eye } from 'lucide-react';
import { format } from 'date-fns';

const MeetingsPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  const { data: meetings, isLoading, refetch } = useQuery(
    ['meetings'],
    () => meetingService.getMeetings(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const filteredMeetings = meetings?.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.meetingCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'upcoming') return matchesSearch && meeting.status === 'scheduled';
    if (filter === 'active') return matchesSearch && meeting.status === 'active';
    if (filter === 'ended') return matchesSearch && meeting.status === 'ended';
    
    return matchesSearch;
  }) || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'ended': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'scheduled': return 'Scheduled';
      case 'active': return 'Active';
      case 'ended': return 'Ended';
      default: return 'Unknown';
    }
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Meetings</h1>
            <p className="mt-2 text-slate-600">Browse, filter, and drop into any room.</p>
          </div>
          <Button onClick={() => navigate('/meetings/new')}>
            <Plus className="h-5 w-5 mr-2" />
            Create Meeting
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search meetings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filter === 'all' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                All
              </Button>
              <Button
                variant={filter === 'upcoming' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter('upcoming')}
              >
                Upcoming
              </Button>
              <Button
                variant={filter === 'active' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter('active')}
              >
                Active
              </Button>
              <Button
                variant={filter === 'ended' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter('ended')}
              >
                Ended
              </Button>
            </div>
          </div>
        </div>

        {/* Meetings List */}
        {filteredMeetings.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Create your first meeting to get started'}
              </p>
              {!searchTerm && (
                <Button onClick={() => navigate('/meetings/new')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Meeting
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMeetings.map(meeting => (
              <Card key={meeting._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{meeting.title}</CardTitle>
                      <CardDescription>
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <Calendar className="h-4 w-4 mr-1" />
                          {format(new Date(meeting.scheduledAt), 'MMM dd, yyyy at h:mm a')}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="h-4 w-4 mr-1" />
                          {meeting.participants.length} participants
                        </div>
                      </CardDescription>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                      {getStatusText(meeting.status)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <p className="font-medium">Meeting Code</p>
                      <p className="font-mono bg-gray-100 px-2 py-1 rounded">{meeting.meetingCode}</p>
                    </div>
                    <div className="flex gap-2">
                      {meeting.status === 'scheduled' && (
                        <Link
                          to={`/meeting/${meeting._id}`}
                          className="text-primary-600 hover:text-primary-500 text-sm font-medium flex items-center"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Join
                        </Link>
                      )}
                      {meeting.status === 'active' && (
                        <Link
                          to={`/meeting/${meeting._id}`}
                          className="text-green-600 hover:text-green-500 text-sm font-medium flex items-center"
                        >
                          <Video className="h-4 w-4 mr-1" />
                          Join Now
                        </Link>
                      )}
                      {meeting.status === 'ended' && (
                        <span className="text-gray-400 text-sm">
                          <Clock className="h-4 w-4 mr-1" />
                          Ended
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingsPage;
