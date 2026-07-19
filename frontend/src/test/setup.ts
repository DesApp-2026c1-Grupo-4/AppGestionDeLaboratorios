import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import React from 'react';

afterEach(() => {
	cleanup();
});

// Silence expected console.error messages from components under test
const _origConsoleError = console.error;
console.error = (...args: any[]) => {
	try {
		const first = args[0];
		if (typeof first === 'string' && first.startsWith('Error al actualizar estado:')) {
			return;
		}
	} catch (e) {
		// ignore
	}
	_origConsoleError(...args);
};

// Global mock for MUI icons used across multiple components
vi.mock('@mui/icons-material', () => {
  const createMockComponent = (testId: string) => () => React.createElement('span', { 'data-testid': testId });
  
  const icons = {
    ArrowBack: createMockComponent('arrow-back-icon'),
    ArrowBackOutlined: createMockComponent('arrow-back-outlined-icon'),
    BiotechOutlined: createMockComponent('biotech-outlined-icon'),
    BuildOutlined: createMockComponent('build-outlined-icon'),
    CheckCircle: createMockComponent('check-circle-icon'),
    CheckCircleOutlined: createMockComponent('check-circle-outlined-icon'),
    CloseOutlined: createMockComponent('close-outlined-icon'),
    ContentCopy: createMockComponent('content-copy-icon'),
    ContentCopyOutlined: createMockComponent('content-copy-outlined-icon'),
    DeleteOutlined: createMockComponent('delete-outlined-icon'),
    Edit: createMockComponent('edit-icon'),
    EditOutlined: createMockComponent('edit-outlined-icon'),
    Inventory2Outlined: createMockComponent('inventory2-outlined-icon'),
    PrecisionManufacturingOutlined: createMockComponent('precision-manufacturing-outlined-icon'),
    ScienceOutlined: createMockComponent('science-outlined-icon'),
    WarningOutlined: createMockComponent('warning-outlined-icon'),
    Warning: createMockComponent('warning-icon'),
    Build: createMockComponent('build-icon'),
    Delete: createMockComponent('delete-icon'),
    AssignmentTurnedInOutlined: createMockComponent('assignment-turned-in-outlined-icon'),
    Save: createMockComponent('save-icon'),
    SaveOutlined: createMockComponent('save-outlined-icon'),
    PostAddOutlined: createMockComponent('post-add-outlined-icon'),
    ApartmentOutlined: createMockComponent('apartment-outlined-icon'),
    MeetingRoomOutlined: createMockComponent('meeting-room-outlined-icon'),
    CircularProgress: createMockComponent('circular-progress-icon'),
    ArrowDropDown: createMockComponent('arrow-drop-down-icon'),
    ExpandMore: createMockComponent('expand-more-icon'),
    ChevronLeft: createMockComponent('chevron-left-icon'),
    ChevronRight: createMockComponent('chevron-right-icon'),
    KeyboardArrowLeft: createMockComponent('keyboard-arrow-left-icon'),
    KeyboardArrowRight: createMockComponent('keyboard-arrow-right-icon'),
    SearchOutlined: createMockComponent('search-outlined-icon'),
    SortOutlined: createMockComponent('sort-outlined-icon'),
    FilterListOutlined: createMockComponent('filter-list-outlined-icon'),
    PersonOutlined: createMockComponent('person-outlined-icon'),
    AddOutlined: createMockComponent('add-outlined-icon'),
    EmailOutlined: createMockComponent('email-outlined-icon'),
    VisibilityOutlined: createMockComponent('visibility-outlined-icon'),
    VisibilityOffOutlined: createMockComponent('visibility-off-outlined-icon'),
    DownloadOutlined: createMockComponent('download-outlined-icon'),
    ErrorOutlined: createMockComponent('error-outlined-icon'),
    InfoOutlined: createMockComponent('info-outlined-icon'),
    WarningAmberOutlined: createMockComponent('warning-amber-outlined-icon'),
    HomeOutlined: createMockComponent('home-outlined-icon'),
    RefreshOutlined: createMockComponent('refresh-outlined-icon'),
  };
  return {
    ...icons,
    __esModule: true,
  };
});
