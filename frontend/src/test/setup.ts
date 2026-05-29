import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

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
