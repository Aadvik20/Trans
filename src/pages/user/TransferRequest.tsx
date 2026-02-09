import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';
import Select from 'react-select';
import { useAppSelector } from '@/app/hooks';
import { RootState } from '@/app/store';
import axiosInstance from '@/services/axiosInstance';
import { showCustomToast } from '@/components/common/showCustomToast';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Loader from '@/components/ui/loader';
const unitTypes = [
  { value: 'WITHINUNIT', label: 'With In Unit' },
  { value: 'OUTSIDEUNIT', label: 'Outside Unit' },
];
const requestTypes = [
  { value: 'MUTUAL', label: 'Mutual Transfer' },
  { value: 'ONREQUEST', label: 'On Request' },
];
const TransferRequest = () => {
  const userDetails = useAppSelector((state: RootState) => state.user);
  const { units, employees } = useAppSelector((state: RootState) => state.masterData.data);
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [options, setOptions] = useState({
    stations: [],
    employees: [],
  });
  console.log(userDetails, 'userDetails');
  const [loading, setLoading] = useState({
    stations: false,
    employees: false,
    requestSubmitting: false,
  });
  const [formData, setFormData] = useState({
    name: userDetails.name,
    empCode: userDetails.EmpCode,
    unitName: userDetails.Unit,
    department: userDetails.Department,
    post: userDetails.Designation,
    reportingManager: userDetails.reportingOfficer,
    contactNumber: userDetails.Mobile,
    currentStation: userDetails.personnelSubArea,
    requestType: '',
    unitType: '',
    selectedUnit: userDetails?.unitId,
    selectedStation: null,
    selectedEmployee: null,
  });
  const fetchStations = async (unitId) => {
    setLoading((prev) => ({ ...prev, stations: true }));
    try {
      const response = await axiosInstance.get(`/Util/stations?unitId=${unitId}`);
      const Stations = response?.data?.data?.map((ele) => ({
        ...ele,
        label: ele.nameofStation,
        value: ele.pkUnitStationId,
      }));
      setOptions((prev) => ({ ...prev, stations: Stations }));
    } catch (error) {
      console.error('Error fetching stations:', error);
    } finally {
      setLoading((prev) => ({ ...prev, stations: false }));
    }
  };
  const fetchEmployees = async (stationId = null, unitId = null) => {
    setLoading((prev) => ({ ...prev, employees: true }));
    let url = '/Util/Mutual-Emp';

    if (stationId) {
      url += `?StationId=${stationId}`;
    }

    if (unitId) {
      url += stationId ? `&UnitId=${unitId}` : `?UnitId=${unitId}`;
    }
    try {
      const response = await axiosInstance.get(url);
      if (response.data.success) {
        const Employees = response.data.data.map((ele) => ({
          ...ele,
          label: ele.userName,
          value: ele.employeeMasterAutoId,
        }));
        setOptions((prev) => ({ ...prev, employees: Employees }));
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading((prev) => ({ ...prev, employees: false }));
    }
  };
  const handleRequestTypeChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      requestType: selectedOption?.value || '',
      unitType: '',
      selectedUnit: null,
      selectedStation: null,
      selectedEmployee: null,
    }));
    setOptions((prev) => ({ ...prev, stations: [], employees: [] }));
    if (errors.requestType) {
      setErrors((prev) => ({ ...prev, requestType: '' }));
    }
  };
  const handleUnitTypeChange = (selectedOption) => {
    const unitTypeValue = selectedOption?.value || '';
    setFormData((prev) => ({
      ...prev,
      unitType: unitTypeValue,
      selectedUnit: null,
      selectedStation: null,
      selectedEmployee: null,
    }));
    setOptions((prev) => ({ ...prev, stations: [], employees: [] }));
    if (unitTypeValue === 'WITHINUNIT') {
      fetchStations(userDetails?.unitId);
    }
    if (errors.unitType) {
      setErrors((prev) => ({ ...prev, unitType: '' }));
    }
  };
  const handleUnitChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      selectedUnit: selectedOption,
      selectedStation: null,
      selectedEmployee: null,
    }));
    setOptions((prev) => ({ ...prev, employees: [] }));
    if (selectedOption) {
      fetchStations(selectedOption.value);
    }
    if (errors.selectedUnit) {
      setErrors((prev) => ({ ...prev, selectedUnit: '' }));
    }
  };
  const handleStationChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      selectedStation: selectedOption,
      selectedEmployee: null,
    }));
    if (selectedOption) {
      if (formData.requestType === 'MUTUAL') {
        fetchEmployees(selectedOption.value, formData.unitType === 'OUTSIDEUNIT' ? formData.selectedUnit?.value : userDetails.unitId);
      }
    }
    if (errors.selectedStation) {
      setErrors((prev) => ({ ...prev, selectedStation: '' }));
    }
  };
  const handleEmployeeChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      selectedEmployee: selectedOption,
    }));

    if (errors.selectedEmployee) {
      setErrors((prev) => ({ ...prev, selectedEmployee: '' }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log(value, 'value');
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };
  const validateForm = () => {
    const newErrors: Record<string, any> = {};
    if (!formData.unitName.trim()) newErrors.unitName = 'Unit Name is required';
    if (!formData.reportingManager.trim()) newErrors.reportingManager = 'Reporting Manager is required';
    const phoneRegex = /^[0-9]{10}$/;
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact Number is required';
    } else if (!phoneRegex.test(formData.contactNumber)) {
      newErrors.contactNumber = 'Please enter a valid 10-digit phone number';
    }
    if (!formData.requestType) newErrors.requestType = 'Request type is required';
    if (!formData.unitType) newErrors.unitType = 'Unit type is required';
    // Validation based on request type and unit type
    if (formData.requestType === 'MUTUAL') {
      if (formData.unitType === 'WITHINUNIT') {
        if (!formData.selectedStation) newErrors.selectedStation = 'Station is required';
        if (!formData.selectedEmployee) newErrors.selectedEmployee = 'Employee is required';
      } else if (formData.unitType === 'OUTSIDEUNIT') {
        if (!formData.selectedUnit) newErrors.selectedUnit = 'Unit is required';
        if (!formData.selectedStation) newErrors.selectedStation = 'Station is required';
        if (!formData.selectedEmployee) newErrors.selectedEmployee = 'Employee is required';
      }
    } else if (formData.requestType === 'ONREQUEST') {
      if (formData.unitType === 'WITHINUNIT') {
        if (!formData.selectedStation) newErrors.selectedStation = 'Station is required';
      } else if (formData.unitType === 'OUTSIDEUNIT') {
        if (!formData.selectedUnit) newErrors.selectedUnit = 'Unit is required';
        if (!formData.selectedStation) newErrors.selectedStation = 'Station is required';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  console.log(formData, 'formData');
  const handleSubmit = async () => {
    if (validateForm()) {
      setLoading((prev) => ({ ...prev, requestSubmitting: true }));
      try {
        const response = await axiosInstance.post('/User/Transfer/Mutual', {
          employeeCode: userDetails.EmpCode,
          autoId: userDetails.employeeMasterAutoId,
          requestUnitId: formData?.selectedUnit?.value ?? userDetails.unitId,
          requestStationId: formData?.selectedStatio?.pkUnitStationId,
          otherUserAutoId: formData?.selectedEmployee?.value,
          nocRefId: 0,
          awardDetails: 'string',
          reportingAutoId: employees?.find((ele) => Number(ele?.employeeCode) === Number(formData?.reportingManager))?.employeeMasterAutoId,
          transferScope: formData.unitType,
          transferType: formData.requestType,
        });
        if (response.data.success) {
          showCustomToast({
            title: 'Request Submitted',
            type: 'success',
            message: 'You Transfer request has been successfully submitted.',
          });
          setFormData({
            name: userDetails.name,
            empCode: userDetails.EmpCode,
            unitName: userDetails.Unit,
            department: userDetails.Department,
            post: userDetails.Designation,
            reportingManager: userDetails.reportingOfficer,
            contactNumber: userDetails.Mobile,
            requestType: '',
            unitType: '',
            selectedUnit: null,
            selectedStation: null,
            selectedEmployee: null,
            currentStation: '',
          });
          setOptions({ stations: [], employees: [] });
        } else {
          if (response.data.errorMessage === 'ALREADY_PENDING_REQUESTBYYOU') {
            showCustomToast({
              title: 'Request Already Pending',
              type: 'error',
              message: 'You already have a pending request. Please wait for it to be processed.',
            });
          } else if (response.data.errorMessage === 'ALREADY_PENDING_REQUEST') {
            showCustomToast({
              title: 'Request Already Pending',
              type: 'error',
              message: 'A request for the selected user is already pending. Please try again later.',
            });
          }
        }
      } catch (err) {
        setLoading((prev) => ({ ...prev, requestSubmitting: false }));
        showCustomToast({
          title: 'Request Failed',
          type: 'error',
          message: 'You Transfer request has been failed.',
        });
      } finally {
        setLoading((prev) => ({ ...prev, requestSubmitting: false }));
      }
    }
  };

  const customSelectStyles = {
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? '#e1e7eb' // gray-200
        : state.isFocused
        ? '#f0f4f6' // gray-100 hover
        : 'white',
      color: '#111827', // gray-900 text
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#111827', // gray-900
    }),
    control: (provided, state) => ({
      ...provided,
      borderColor: state.isFocused ? '#9ca3af' : '#d1d5db', // gray-400
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#9ca3af',
      },
    }),
  };
  const reportingOptions = useMemo(
    () =>
      employees.map((emp) => ({
        value: emp.employeeMasterAutoId ?? '',
        label: emp.userName,
        empName: emp.userName,
        empCode: emp.employeeCode,
        designation: emp.deptDfccil,
        positionGrade: emp.positionGrade,
        department: emp.post,
        dob: emp.dob,
        dojdfccil: emp.dojdfccil,
        doretirement: emp.doretirement,
      })),
    [employees]
  );
  const employeeOptions = useMemo(
    () =>
      options.employees
        ?.filter((ele) => Number(ele?.employeeCode) !== Number(userDetails?.EmpCode))
        ?.map((emp) => ({
          value: emp.employeeMasterAutoId ?? '',
          label: emp.userName,
          empName: emp.userName,
          empCode: emp.employeeCode,
          designation: emp.deptDfccil,
          positionGrade: emp.positionGrade,
          department: emp.post,
          dob: emp.dob,
          dojdfccil: emp.dojdfccil,
          doretirement: emp.doretirement,
        })),
    [options?.employees, userDetails?.EmpCode]
  );
  const showUnitSelect = formData.unitType === 'OUTSIDEUNIT';
  const showStationSelect = formData.unitType === 'WITHINUNIT' || (formData.unitType === 'OUTSIDEUNIT' && formData.selectedUnit);
  const showEmployeeSelect = formData.requestType === 'MUTUAL' && formData.selectedStation;

  return (
    <div className="min-h-screen  p-4 md:p-8">
      <div className="mx-auto">
        {loading?.requestSubmitting && <Loader />}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
          <CardHeader className="space-y-1 rounded-t-lg">
            <CardTitle className="text-2xl md:text-3xl font-bold">Transfer Request Form</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-gray-700">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    disabled
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    className={`transition-all ${errors.name ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="empCode" className="text-sm font-semibold text-gray-700">
                    Employee Code <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    disabled
                    id="empCode"
                    name="empCode"
                    value={formData.empCode}
                    onChange={handleInputChange}
                    placeholder="Enter employee code"
                    className={`transition-all ${errors.empCode ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.empCode && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.empCode}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unitName" className="text-sm font-semibold text-gray-700">
                    Unit Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    disabled
                    id="unitName"
                    name="unitName"
                    value={formData.unitName}
                    onChange={handleInputChange}
                    placeholder="Enter unit name"
                    className={`transition-all ${errors.unitName ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.unitName && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.unitName}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department" className="text-sm font-semibold text-gray-700">
                    Department <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    disabled
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="Enter department"
                    className={`transition-all ${errors.department ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.department && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.department}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="post" className="text-sm font-semibold text-gray-700">
                    Post <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    disabled
                    id="post"
                    name="post"
                    value={formData.post}
                    onChange={handleInputChange}
                    placeholder="Enter post/designation"
                    className={`transition-all ${errors.post ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.post && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.post}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reportingManager" className="text-sm font-semibold text-gray-700">
                    Reporting Manager <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    id="reportingManager"
                    // isDisabled
                    value={reportingOptions.find((opt) => Number(opt.empCode) === Number(formData.reportingManager)) || null}
                    onChange={handleInputChange}
                    options={reportingOptions}
                    placeholder="Select reporting manager"
                    isClearable
                    styles={customSelectStyles}
                    formatOptionLabel={(option: any) => (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center bg-primary text-white rounded-full font-bold uppercase">
                          {option?.empName?.[0]}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{option?.empName}</div>
                          <div className="text-xs text-gray-500">
                            {option?.empCode} | {option?.designation} | {option?.department}
                          </div>
                        </div>
                      </div>
                    )}
                    filterOption={(option, inputValue) => {
                      const search = inputValue.toLowerCase();
                      return (
                        option.data.empName?.toLowerCase().includes(search) ||
                        option.data.empCode?.toLowerCase().includes(search) ||
                        option.data.designation?.toLowerCase().includes(search) ||
                        option.data.department?.toLowerCase().includes(search)
                      );
                    }}
                    className={errors.reportingManager ? 'border-red-500' : ''}
                  />

                  {errors.reportingManager && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.reportingManager}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentStation" className="text-sm font-semibold text-gray-700">
                    Current Station <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="currentStation"
                    name="currentStation"
                    disabled
                    value={formData.currentStation}
                    onChange={handleInputChange}
                    placeholder="Enter current station name"
                    className={`transition-all ${errors.currentStation ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.currentStation && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.currentStation}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactNumber" className="text-sm font-semibold text-gray-700">
                    Contact Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="contactNumber"
                    name="contactNumber"
                    type="tel"
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                    className={`transition-all ${errors.contactNumber ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'}`}
                  />
                  {errors.contactNumber && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.contactNumber}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requestType" className="text-sm font-semibold text-gray-700">
                    Request Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    id="requestType"
                    value={requestTypes.find((rt) => rt.value === formData.requestType) || null}
                    onChange={handleRequestTypeChange}
                    options={requestTypes}
                    placeholder="Select request type"
                    isClearable
                    styles={customSelectStyles}
                    className={errors.requestType ? 'border-red-500' : ''}
                  />
                  {errors.requestType && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.requestType}
                    </p>
                  )}
                </div>
                {formData.requestType && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-5 duration-500">
                    <Label htmlFor="unitType" className="text-sm font-semibold text-gray-700">
                      Unit Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      id="unitType"
                      value={unitTypes.find((ut) => ut.value === formData.unitType) || null}
                      onChange={handleUnitTypeChange}
                      options={unitTypes}
                      placeholder="Select unit type"
                      isClearable
                      styles={customSelectStyles}
                      className={errors.unitType ? 'border-red-500' : ''}
                    />
                    {errors.unitType && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.unitType}
                      </p>
                    )}
                  </div>
                )}
                {showUnitSelect && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-5 duration-500">
                    <Label htmlFor="selectedUnit" className="text-sm font-semibold text-gray-700">
                      Select Unit <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      id="selectedUnit"
                      value={formData.selectedUnit}
                      onChange={handleUnitChange}
                      options={units?.map((ele) => ({
                        label: ele.unitName,
                        value: ele.unitid,
                      }))}
                      placeholder="Select unit"
                      isClearable
                      isLoading={loading.units}
                      styles={customSelectStyles}
                      className={errors.selectedUnit ? 'border-red-500' : ''}
                    />
                    {errors.selectedUnit && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.selectedUnit}
                      </p>
                    )}
                  </div>
                )}
                {showStationSelect && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-5 duration-500">
                    <Label htmlFor="selectedStation" className="text-sm font-semibold text-gray-700">
                      Select Station <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      id="selectedStation"
                      value={formData.selectedStation}
                      onChange={handleStationChange}
                      options={options.stations}
                      placeholder="Select station"
                      isClearable
                      isLoading={loading.stations}
                      styles={customSelectStyles}
                      className={errors.selectedStation ? 'border-red-500' : ''}
                    />
                    {errors.selectedStation && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.selectedStation}
                      </p>
                    )}
                  </div>
                )}
                {showEmployeeSelect && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-5 duration-500">
                    <Label htmlFor="selectedEmployee" className="text-sm font-semibold text-gray-700">
                      Select Employee <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      id="selectedEmployee"
                      value={formData.selectedEmployee}
                      onChange={handleEmployeeChange}
                      options={employeeOptions}
                      placeholder="Select employee"
                      isClearable
                      isLoading={loading.employees}
                      styles={customSelectStyles}
                      formatOptionLabel={(option: any) => (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center bg-primary text-white rounded-full font-bold uppercase">
                            {option?.empName?.[0]}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-800">{option?.empName}</div>
                            <div className="text-xs text-gray-500">
                              {option?.empCode} | {option?.designation} | {option?.department}
                            </div>
                          </div>
                        </div>
                      )}
                      filterOption={(option, inputValue) => {
                        const search = inputValue.toLowerCase();
                        return (
                          option.data.empName?.toLowerCase().includes(search) ||
                          option.data.empCode?.toLowerCase().includes(search) ||
                          option.data.designation?.toLowerCase().includes(search) ||
                          option.data.department?.toLowerCase().includes(search)
                        );
                      }}
                      className={errors.selectedEmployee ? 'border-red-500' : ''}
                    />
                    {errors.selectedEmployee && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.selectedEmployee}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="pt-6 border-t flex justify-end">
                <ConfirmDialog
                  triggerClassName="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  description="Are you sure you want to submit this transfer request?"
                  actionLabel="Submit Request"
                  triggerLabel="Submit Transfer Request"
                  onConfirm={handleSubmit}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TransferRequest;
