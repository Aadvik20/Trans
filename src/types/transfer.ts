export interface TransferResponse {
  data: {
    requests: TransferRequest[];
  };
}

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