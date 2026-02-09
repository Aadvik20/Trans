import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import axiosInstance from "@/services/axiosInstance"

interface RequestType {
    requestId: number
    transferType: string
    employeeName: string
    employeeCode: string
    employeeDepartment: string
    employeeLocation: string
    employeeStation?: string
    requestedStation?: string
    currentStatusName?: string
    createdDate?: string
}

interface Props {
    open: boolean
    onClose: () => void
    data: { requestId: number } | null
}

const RequestDetailsModal = ({ open, onClose, data }: Props) => {

    const [details, setDetails] = useState<RequestType | null>(null)
    const [loading, setLoading] = useState(false)
    const [remarks, setRemarks] = useState("")
    const [actionLoading, setActionLoading] = useState(false)

    const handleAction = async (actionType: "APPROVE" | "REJECT") => {
        if (!details) return

        try {
            setActionLoading(true)

            const payload = {
                requestId: details.requestId,
                transferType: details.transferType,
                action: actionType,
                remarks: remarks
            }

            await axiosInstance.post(
                "/User/Transfer/Approval/Process",
                payload
            )

            alert(`Request ${actionType} Successfully`)
            onClose()

        } catch (error) {
            console.error("Action API Error:", error)
        } finally {
            setActionLoading(false)
        }
    }


    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Request Details</DialogTitle>
                </DialogHeader>

                {loading ? (
                    <p>Loading...</p>
                ) : details ? (
                    <div className="space-y-3 text-sm">
                        <p><strong>Request ID:</strong> {details.requestId}</p>
                        <p><strong>Transfer Type:</strong> {details.transferType}</p>
                        <p><strong>Employee Name:</strong> {details.employeeName}</p>
                        <p><strong>Employee Code:</strong> {details.employeeCode}</p>
                        <p><strong>Department:</strong> {details.employeeDepartment}</p>
                        <p><strong>Location:</strong> {details.employeeLocation}</p>
                        <p><strong>Station:</strong> {details.employeeStation}</p>
                        <p><strong>Requested Station:</strong> {details.requestedStation}</p>
                        <p><strong>Status:</strong> {details.currentStatusName}</p>
                        <p><strong>Created Date:</strong> {details.createdDate}</p>
                    </div>

                ) : (
                    <p>No Data Found</p>
                )}
                <div className="mt-4 space-y-3">
                    <textarea
                        placeholder="Enter remarks..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        className="w-full border rounded p-2 text-sm"
                    />

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={() => handleAction("REJECT")}
                            className="px-4 py-2 bg-red-500 text-white rounded"
                            disabled={actionLoading}
                        >
                            Reject
                        </button>

                        <button
                            onClick={() => handleAction("APPROVE")}
                            className="px-4 py-2 bg-green-600 text-white rounded"
                            disabled={actionLoading}
                        >
                            Approve
                        </button>
                    </div>
                </div>

            </DialogContent>
        </Dialog>
    )
}

export default RequestDetailsModal
