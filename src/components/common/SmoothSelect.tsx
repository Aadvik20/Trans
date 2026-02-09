import React from 'react';
import { createPortal } from 'react-dom';
import Select, {
  components,
  type GroupBase,
  type SingleValue,
  type Props as ReactSelectProps,
  type StylesConfig,
  type FormatOptionLabelMeta,
} from 'react-select';

export type SmoothSelectOption = {
  value: string | number;
  label: string;

  empCode?: string;
  empName?: string;
  designation?: string;
  department?: string;

  [key: string]: any;
};

type SmoothSelectProps<Option extends SmoothSelectOption> = {
  id?: string;
  options: Option[];
  value: Option | null;
  onChange: (value: Option | null) => void;

  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  isLoading?: boolean;
  isSearchable?: boolean;

  styles?: StylesConfig<Option, false, GroupBase<Option>>;
  classNamePrefix?: string;

  maxMenuHeight?: number;
  selectProps?: Partial<ReactSelectProps<Option, false, GroupBase<Option>>>;
};

const DEFAULT_ROW_HEIGHT = 52; // not used anymore, but kept for reference

// Custom option display with avatar and details
function CustomOptionLabel({ data }: FormatOptionLabelMeta<Option>) {
  const option = data as SmoothSelectOption;

  return (
    <div className="flex items-center gap-3 py-1">
      <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center bg-primary text-white rounded-full font-bold uppercase text-sm">
        {(option?.empName || option?.label || '')?.[0] || '?'}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-gray-900 truncate">{option?.empName || option?.label}</div>
        <div className="text-xs text-gray-500 truncate">
          {option?.empCode ?? option?.value}
          {option?.designation ? ` | ${option.designation}` : ''}
          {option?.department ? ` | ${option.department}` : ''}
        </div>
      </div>
    </div>
  );
}

// Custom filtering: search across multiple fields
function customFilterOption<Option extends SmoothSelectOption>(option: { label: string; value: any; data: Option }, rawInput: string) {
  const input = rawInput.trim().toLowerCase();
  if (!input) return true;

  const d = option.data;

  return (
    String(d.empName ?? d.label ?? '')
      .toLowerCase()
      .includes(input) ||
    String(d.empCode ?? d.value ?? '')
      .toLowerCase()
      .includes(input) ||
    String(d.designation ?? '')
      .toLowerCase()
      .includes(input) ||
    String(d.department ?? '')
      .toLowerCase()
      .includes(input)
  );
}

// Portal Menu using createPortal to document.body
const PortalMenu = (props: any) => {
  const { children, getStyles } = props;

  const menuStyle = getStyles('menu', props) as React.CSSProperties;

  // Fallback for SSR
  if (typeof document === 'undefined') {
    return <components.Menu {...props}>{children}</components.Menu>;
  }

  return createPortal(
    <div
      style={{
        ...menuStyle,
        position: 'fixed', // important: prevents page jump and ensures correct positioning
        top: menuStyle.top,
        left: menuStyle.left,
        zIndex: 9999,
      }}
    >
      {children}
    </div>,
    document.body
  );
};

export default function SmoothSelect<Option extends SmoothSelectOption>({
  id,
  options = [],
  value,
  onChange,

  placeholder = 'Select...',
  isClearable = true,
  isDisabled = false,
  isLoading = false,
  isSearchable = true,

  styles,
  classNamePrefix = 'smooth-select',

  maxMenuHeight = 300,

  selectProps,
}: SmoothSelectProps<Option>) {
  return (
    <Select<Option, false, GroupBase<Option>>
      inputId={id}
      options={options}
      value={value}
      onChange={(newValue: SingleValue<Option>) => onChange(newValue ?? null)}
      placeholder={placeholder}
      isClearable={isClearable}
      isDisabled={isDisabled}
      isLoading={isLoading}
      isSearchable={isSearchable}
      // Custom rendering & behavior
      formatOptionLabel={CustomOptionLabel}
      filterOption={customFilterOption}
      // Portal + positioning
      menuPortalTarget={document.body} // fallback if portal fails
      menuPosition="fixed"
      components={{ Menu: PortalMenu }}
      // Styling
      styles={{
        ...styles,
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
      }}
      classNamePrefix={classNamePrefix}
      maxMenuHeight={maxMenuHeight}
      {...selectProps}
    />
  );
}
