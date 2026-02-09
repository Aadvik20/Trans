import React, { useEffect, useState } from 'react';
import { Calendar, CalendarCheck, User, Eye, Download, FileText, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import TableList from '@/components/ui/data-table';
import Select from 'react-select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import axiosInstance from '@/services/axiosInstance';
import { TransferResponse, } from '@/types/transfer';


export interface TransferRequest {
  requestId: number;
  requestType: string;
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

export interface CardStatus {
  data: TransferRequest[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}


const TrackRequest = () => {
  const [statusFilter, setStatusFilter] = useState({ label: 'All', value: 'all' });
  const [cardData, setCardData] = useState<CardStatus | null>(null);
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("https://uattransferapi.dfccil.com/api/User/Transfer/Mutual/Sent");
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
      Approved: { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
      Pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock },
      Rejected: { color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
      'Under Review': { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: AlertCircle },
    };

    const config = statusConfig[status] || statusConfig['Pending'];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} border hover:text-white flex items-center gap-1 w-fit`}>
        <Icon className="w-3 h-3" />
        {status}
      </Badge>
    );
  };

  const columns = [
    {
      accessorKey: 'key',
      header: 'S.No.',
      cell: ({ row }) => <div className="px-2 font-medium text-gray-700">{row.index + 1}</div>,
    },
    {
      accessorKey: 'employeeCode',
      header: 'Employee Code',
      cell: ({ row }) => <div className="font-mono text-sm font-semibold text-gray-900">{row.original.otherEmployeeCode ?? '-'}</div>,
    },
    {
      accessorKey: 'userName',
      header: 'Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-sm">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-semibold text-gray-900" title={row?.original?.otherEmployeeName}>
              {row.original?.otherEmployeeName}
            </div>
            <div className="text-xs text-gray-500">{row.original?.userPost}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'userDept',
      header: 'Department',
      cell: ({ row }) => <div className="text-sm text-gray-700">{row?.original?.otherEmployeeDepartment ? row?.original?.otherEmployeeDepartment : '-'}</div>,
    },
    {
      accessorKey: 'requestType',
      header: 'Request Type',
      cell: ({ row }) => <div className="font-normal">{row.original.requestType}</div>,
    },
    {
      accessorKey: 'fromLocation',
      header: 'From → To',
      cell: ({ row }) => (
        <div className="text-sm">
          <span className="text-gray-700">{row.original.otherEmployeeStation}</span>
          <span className="mx-2 text-gray-400">→</span>
          <span className="text-blue-600 font-medium">{row.original.otherEmployeeLocation}</span>
        </div>
      ),
    },
    {
      accessorKey: 'session',
      header: 'Session',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <CalendarCheck className="w-4 h-4 text-gray-500" />
          {row.original.session}
        </div>
      ),
    },
    {
      accessorKey: 'createdDate',
      header: 'Created Date',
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
      accessorKey: 'approvedDate',
      header: 'Approved On',
      cell: ({ row }) => {
        if (!row.original.approvedDate) {
          return <span className="text-gray-400 text-sm">-</span>;
        }
        return (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">
              {new Date(row.original.approvedDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'Action',
      header: 'Action',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" className=" hover:bg-blue-50 rounded-lg transition-colors group" title="View Details">
            <Eye className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
          </Button>
        </div>
      ),
    },
  ];

  // Stats for dashboard cards
  const stats = [
    {
    title: "Total Requests",
    value: cardData?.totalRecords ?? 0,
    icon: FileText,
    color: "blue",
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
  },
    {
      title: 'Approved',
      value: '15',
      icon: CheckCircle2,
      color: 'green',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Pending',
      value: '7',
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
    },
    {
      title: 'Rejected',
      value: '2',
      icon: XCircle,
      color: 'red',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="min-h-screen  p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Stats Cards */}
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
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Request History</CardTitle>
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
    </div>
  );
};

export default TrackRequest;
