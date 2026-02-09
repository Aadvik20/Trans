import React, { useEffect, useState } from 'react';
import {
  User,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Building2,
  Briefcase,
  ArrowLeftRight,
  Info,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import TableList from '@/components/ui/data-table';
//import RequestDetailsDialog from '@/components/common/UserRequestDailog';
import { Label } from '@/components/ui/label';
import Select from 'react-select';
import { showCustomToast } from '@/components/common/showCustomToast';
export type TransferRequestList = TransferRequest[];
import axiosInstance from '@/services/axiosInstance';
import RequestDetailsDialog from '@/components/common/UserRequestDailog';

export interface TransferRequest {
  requestId: number;
  requestType: "SENT" | "RECEIVED" | string;
  otherEmployeeAutoId: number;
  otherEmployeeCode: string;
  otherEmployeeName: string;
  otherEmployeePost: string;
  otherEmployeeDepartment: string;
  otherEmployeeLocation: string;
  otherEmployeeStation: string;
  otherEmployeeGrade: string;
  statusCode: number;
  statusName: string;
  statusTrackValue: string;
  requestedDate: string;
  updatedDate: string | null;
  transferScope: string;
  transferType: string;
  isCancelledBySystem: boolean | null;
  cancellationReason: string | null;
  canAccept: boolean;
  canReject: boolean;
  canCancel: boolean;
}

export interface PaginatedTransferData {
  requests: TransferRequest[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const MutualRequest = () => {
  const [statusFilter, setStatusFilter] = useState({ label: 'All', value: 'all' });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [cardData, setCardData] = useState<PaginatedTransferData | null>(null);
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [isLoading, setIsLoading] = useState(false);



  // Mock data - requests sent TO the logged-in user
  useEffect(() => {
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("https://uattransferapi.dfccil.com/api/User/Transfer/Mutual/Received");
      setRequests(response.data.data.requests);
      setCardData(response.data.data);
      console.log(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  fetchData();
}, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      'Pending Response': {
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: Clock,
      },
      Accepted: {
        color: 'bg-green-100 text-green-700 border-green-200',
        icon: CheckCircle,
      },
      Rejected: {
        color: 'bg-red-100 text-red-700 border-red-200',
        icon: XCircle,
      },
      'Under Admin Review': {
        color: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: AlertCircle,
      },
    };

    const config = statusConfig[status] || statusConfig['Pending Response'];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} border hover:text-white flex items-center gap-1 w-fit`}>
        <Icon className="w-3 h-3" />
        {status}
      </Badge>
    );
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const handleAction = (request, action) => {
    setSelectedRequest(request);
    setActionType(action);
    setShowActionModal(true);
  };

  const confirmAction = () => {
    console.log(`${actionType} request:`, selectedRequest);
    setShowActionModal(false);
    setActionType('');
    setSelectedRequest(null);
  };

  const columns = [
    {
      accessorKey: 'key',
      header: 'Ser. No.',
      cell: ({ row }) => <div className="px-2 font-medium text-gray-700">{row.index + 1}</div>,
    },
    {
      accessorKey: 'requestId',
      header: 'Request ID',
      cell: ({ row }) => <div className="font-mono text-sm font-semibold text-blue-600">{row.original.requestId}</div>,
    },
    {
      accessorKey: 'requesterName',
      header: 'From Employee',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-sm">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">{row.original.otherEmployeeName}</div>
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              {row.original.otherEmployeePost}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'requesterLocation',
      header: 'Their Location',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-gray-500" />
          <span className="font-medium text-gray-700">{row.original.otherEmployeeLocation}</span>
        </div>
      ),
    },
    {
      accessorKey: 'requesterDept',
      header: 'Department',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm">
          <Building2 className="w-4 h-4 text-gray-500" />
          <span className="text-gray-700">{row.original.otherEmployeeDepartment}</span>
        </div>
      ),
    },
    {
      accessorKey: 'requestDate',
      header: 'Request Date',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">
            {new Date(row.original.requestedDate).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => getStatusBadge(row.original.statusTrackValue),
    },
    {
      accessorKey: 'Action',
      header: 'Action',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <button onClick={() => handleViewDetails(row.original)} className="p-2 hover:bg-blue-50 rounded-lg transition-colors group" title="View Details">
            <Eye className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
          </button>
          {row.original.status === 'Pending Response' && (
            <>
              <button
                onClick={() => handleAction(row.original, 'accept')}
                className="p-2 hover:bg-green-50 rounded-lg transition-colors group"
                title="Accept Request"
              >
                <ThumbsUp className="w-4 h-4 text-gray-600 group-hover:text-green-600" />
              </button>
              <button
                onClick={() => handleAction(row.original, 'reject')}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                title="Reject Request"
              >
                <ThumbsDown className="w-4 h-4 text-gray-600 group-hover:text-red-600" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const stats = [
    {
      title: 'Total Requests',
      value: cardData?.totalRecords ?? 0,
      icon: ArrowLeftRight,
      color: 'blue',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Pending Response',
      value: "12",
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
    },
    {
      title: 'Accepted',
      value: "10",
      icon: CheckCircle,
      color: 'green',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Rejected',
      value: "05",
      icon: XCircle,
      color: 'red',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="min-h-screen  p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Mutual Transfer Requests</h1>
            <p className="text-gray-600 mt-1">Requests from other employees who want to swap locations with you</p>
          </div>
        </div>
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            These are mutual transfer requests from employees at other locations who want to exchange positions with you. Review each request and accept or
            reject based on your preference.
          </AlertDescription>
        </Alert>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    </div>
                    <div className={`${stat.bgColor} p-3 rounded-lg`}>
                      <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Received Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <TableList
              showSearchInput={true}
              rightElements={
                <div>
                  <Label className="text-md">Select Filter</Label>
                  <Select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e);
                    }}
                    className="min-w-[160px] mt-1"
                    options={[
                      { label: 'All', value: 'all' },
                      { label: 'Pending', value: 'pending' },
                      { label: 'Approve', value: 'approve' },
                      { label: 'Rejected', value: 'rejected' },
                    ]}
                  />
                </div>
              }
              data={requests}
              columns={columns}
            />
          </CardContent>
        </Card>
      </div>

      <RequestDetailsDialog
        open={showDetailsModal}
        setOpen={setShowDetailsModal}
        selectedRequest={selectedRequest}
        onAccept={(req) => handleAction(req, 'accept')}
        onReject={(req) => handleAction(req, 'reject')}
      />

      {/* Action Confirmation Modal */}
      {showActionModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              {actionType === 'accept' ? (
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <ThumbsUp className="w-6 h-6 text-green-600" />
                </div>
              ) : (
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <ThumbsDown className="w-6 h-6 text-red-600" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold">{actionType === 'accept' ? 'Accept Transfer Request' : 'Reject Transfer Request'}</h3>
                <p className="text-sm text-gray-600">Request ID: {selectedRequest.requestId}</p>
              </div>
            </div>
            <p className="text-gray-700">
              Are you sure you want to {actionType} the mutual transfer request from <span className="font-semibold">{selectedRequest.otherEmployeeName}</span> in{' '}
              {selectedRequest.requesterLocation}?
            </p>
            {actionType === 'accept' && (
              <Alert className="border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800 text-sm">
                  By accepting, you agree to exchange your position in {currentUser.otherEmployeeLocation} with {selectedRequest.otherEmployeeName}'s position in{' '}
                  {selectedRequest.requesterLocation}. The request will then be sent to admin for final approval.
                </AlertDescription>
              </Alert>
            )}
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => {
                  setShowActionModal(false);
                  setActionType('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className={`px-4 py-2 text-white rounded-md transition-colors ${
                  actionType === 'accept' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Yes, {actionType === 'accept' ? 'Accept' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MutualRequest;
