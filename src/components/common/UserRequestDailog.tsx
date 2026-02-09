import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ArrowLeftRight, User, Phone, Mail, MapPin, AlertCircle, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { RootState } from '@/app/store';
interface RequestDetailsDialogProps {
  open: boolean;
  setOpen: (value: boolean) => void;
  selectedRequest: any;
  onAccept: (request: any) => void;
  onReject: (request: any) => void;
}

export default function RequestDetailsDialog({ open, setOpen, selectedRequest, onAccept, onReject }: RequestDetailsDialogProps) {
  if (!selectedRequest) return null;
  const currentUser = useAppSelector((state: RootState) => state.user)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-4xl p-0 rounded-xl overflow-hidden border">
        {/* Header */}
        <DialogHeader className="border-b py-3 px-6 text-black">
          <div className="flex items-center justify-between pr-6">
            <div>
              <DialogTitle className="text-xl font-semibold">Transfer Request</DialogTitle>
              <p className="text-xs opacity-90">{selectedRequest.requestId}</p>
            </div>
            <Badge
              className={`px-3 hover:text-white py-1 text-xs font-semibold rounded-full ${selectedRequest.statusTrackValue === 'Pending Response'
                  ? 'bg-yellow-300 text-yellow-900'
                  : selectedRequest.statusTrackValue === 'Accepted'
                    ? 'bg-green-300 text-green-900'
                    : 'bg-red-300 text-red-900'
                }`}
            >
              {selectedRequest.statusTrackValue}
            </Badge>
          </div>
        </DialogHeader>
        <div className="px-6 py-4 max-h-[60vh] overflow-y-auto space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="flex justify-between items-center gap-4">
              <div className="flex-1 text-center">
                <p className="text-xs text-gray-500 mb-1">From</p>
                <div className="bg-white p-3 rounded-lg shadow-sm border">
                  <p className="font-medium">{selectedRequest.otherEmployeeName}</p>
                  <p className="text-xs text-gray-600">{selectedRequest.otherEmployeeLocation}</p>
                </div>
              </div>
              <ArrowLeftRight className="w-28 h-6 text-purple-500 mt-5" />
              <div className="flex-1 text-center">
                <p className="text-xs text-gray-500 mb-1">To (You)</p>
                <div className="bg-white p-3 rounded-lg shadow-sm border">
                  <p className="font-medium">{currentUser?.name}</p>
                  <p className="text-xs text-gray-600">{currentUser?.Unit}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-blue-600" />
              </div>
              Requester Details
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 rounded-lg">
              <Detail label="Name" value={selectedRequest.otherEmployeeName} />
              <Detail label="Emp Code" value={selectedRequest.otherEmployeeCode} />
              <Detail label="Designation" value={selectedRequest.otherEmployeePost} />
              <Detail label="Department" value={selectedRequest.otherEmployeeDepartment} />
              <Detail label="Unit" value={selectedRequest.otherEmployeeLocation} />
              <Detail
                label="Location"
                value={
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {selectedRequest.otherEmployeeLocation}
                  </span>
                }
              />
              <Detail
                label="Contact"
                value={
                  <span className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {selectedRequest.requesterContact}
                  </span>
                }
              />
              <Detail
                label="Email"
                value={
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {selectedRequest.requesterEmail}
                  </span>
                }
              />
              <Detail label="Session" value={selectedRequest.session} />
              <Detail label="Request Date" value={new Date(selectedRequest.requestDate).toLocaleDateString('en-IN')} />
              {selectedRequest.yourResponse && (
                <>
                  <Detail
                    label="Your Response"
                    value={
                      <Badge
                        className={
                          selectedRequest.yourResponse === 'Accepted'
                            ? 'bg-green-200 hover:text-white text-green-800'
                            : 'bg-red-200 text-red-800 hover:text-white'
                        }
                      >
                        {selectedRequest.yourResponse}
                      </Badge>
                    }
                  />
                  <Detail
                    label="Response Date"
                    value={selectedRequest.requestedDate ? new Date(selectedRequest.requestedDate).toLocaleDateString('en-IN') : '-'}
                  />
                </>
              )}
            </div>
          </div>
          <div className=" p-4 rounded-lg">
            <div>
              <p className="text-xs text-gray-600">Reason for Request</p>
              <p className="text-sm font-medium text-gray-900 mt-1">{selectedRequest.remarks}</p>
            </div>
          </div>
        </div>
        <div className="p-4 border-t bg-white flex justify-end gap-3">
          {selectedRequest.status === 'Pending Response' ? (
            <>
              <button
                onClick={() => {
                  setOpen(false);
                  onReject(selectedRequest);
                }}
                className="px-5 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm flex items-center gap-2"
              >
                <ThumbsDown className="w-4 h-4" />
                Reject
              </button>

              <button
                onClick={() => {
                  setOpen(false);
                  onAccept(selectedRequest);
                }}
                className="px-5 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm flex items-center gap-2"
              >
                <ThumbsUp className="w-4 h-4" />
                Accept
              </button>
            </>
          ) : (
            <button onClick={() => setOpen(false)} className="px-5 py-2 border rounded-md hover:bg-gray-50 text-sm">
              Close
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Detail({ label, value }: any) {
  return (
    <div className="text-sm">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-900 truncate">{value}</p>
    </div>
  );
}
