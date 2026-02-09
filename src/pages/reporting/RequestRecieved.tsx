import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import axiosInstance from '@/services/axiosInstance';
import RequestDetailsModal from '@/components/common/RequestDetailsModal';
import { Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface RequestType {
  requestId: number
  transferType: string
  employeeName: string
  employeeCode: string
  employeeDepartment: string
  employeeLocation: string
}

const RequestRecieved = () => {

  const [data, setData] = useState<RequestType[]>([])
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRow, setSelectedRow] = useState<RequestType | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await axiosInstance.get(
        "/User/Transfer/ReportingOfficer/PendingRequests"
      )

      const apiData = response.data?.data?.requests

      if (Array.isArray(apiData)) {
        setData(apiData)
      } else {
        setData([])
      }

    } catch (err: any) {
      console.error("API Error:", err)
      setError("Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }



  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              Reporting Officer Request Received
            </CardTitle>
          </CardHeader>

          <CardContent>

            {loading && <p className="p-4">Loading...</p>}

            {error && <p className="p-4 text-red-500">{error}</p>}

            {!loading && !error && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='text-white'>Request ID</TableHead>
                    <TableHead className='text-white'>Type</TableHead>
                    <TableHead className='text-white'>Name</TableHead>
                    <TableHead className='text-white'>Code</TableHead>
                    <TableHead className='text-white'>Department</TableHead>
                    <TableHead className='text-white'>Location</TableHead>
                    <TableHead className='text-white'>Action</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        No Data Found
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.map((row) => (
                      <TableRow key={row.requestId}>
                        <TableCell>{row.requestId}</TableCell>
                        <TableCell>{row.requestId}</TableCell>
                        <TableCell>{row.employeeName}</TableCell>
                        <TableCell>{row.employeeCode}</TableCell>
                        <TableCell>{row.employeeDepartment}</TableCell>
                        <TableCell>{row.employeeLocation}</TableCell>
                        <TableCell>
                          <button
                            onClick={() => {
                              setSelectedRow(row)
                              setIsModalOpen(true)
                            }}
                          >
                            <Eye className="w-5 h-5 cursor-pointer" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}

          </CardContent>
        </Card>
      </div>

      <RequestDetailsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={selectedRow}
      />
    </div>
  )
}

export default RequestRecieved
