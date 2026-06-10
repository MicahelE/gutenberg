/**
 * @jest-environment jsdom
 */

import { renderHook } from '@testing-library/react';
import { ThemeContext } from '../context';
import type { ThemeProviderSettings } from '../types';
import { useThemeProviderStyles } from '../use-theme-provider-styles';

// Renders the hook as if it were nested inside a parent `<ThemeProvider>` whose
// resolved settings are `inherited`.
function withInheritedSettings( inherited: ThemeProviderSettings ) {
	return ( { children }: { children: React.ReactNode } ) => (
		<ThemeContext.Provider value={ { resolvedSettings: inherited } }>
			{ children }
		</ThemeContext.Provider>
	);
}

describe( 'useThemeProviderStyles', () => {
	describe( 'when settings resolve to the inherited values', () => {
		it( 'returns `undefined` styles when no overrides are passed', () => {
			const { result } = renderHook( () => useThemeProviderStyles() );
			expect( result.current.themeProviderStyles ).toBeUndefined();
		} );

		it.each( [
			[ 'uppercase hex', '#3858E9', '#FCFCFC' ],
			[ 'mixed case hex', '#3858E9', '#fCfCfC' ],
			[ 'rgb()', 'rgb(56, 88, 233)', 'rgb(252, 252, 252)' ],
		] )(
			'treats %s representations of the defaults as defaults',
			( _, primary, background ) => {
				const { result } = renderHook( () =>
					useThemeProviderStyles( {
						color: { primary, background },
					} )
				);
				expect( result.current.themeProviderStyles ).toBeUndefined();
			}
		);

		it( 'returns `undefined` when a nested provider resolves to its inherited values', () => {
			const { result } = renderHook(
				() =>
					useThemeProviderStyles( { color: { primary: 'hotpink' } } ),
				{
					wrapper: withInheritedSettings( {
						color: { primary: 'hotpink' },
					} ),
				}
			);
			expect( result.current.themeProviderStyles ).toBeUndefined();
		} );

		it( 'still emits the cursor variable when only `cursor.control` is set', () => {
			const { result } = renderHook( () =>
				useThemeProviderStyles( {
					cursor: { control: 'pointer' },
				} )
			);
			expect( result.current.themeProviderStyles ).toEqual( {
				'--wpds-cursor-control': 'pointer',
			} );
		} );
	} );

	describe( 'when settings differ from the inherited values', () => {
		it( 'emits `--wp-admin-theme-color*` overrides when `color.primary` differs', () => {
			const { result } = renderHook( () =>
				useThemeProviderStyles( {
					color: { primary: 'hotpink' },
				} )
			);
			expect( result.current.themeProviderStyles ).toBeDefined();
			expect(
				Object.keys( result.current.themeProviderStyles ?? {} )
			).toEqual(
				expect.arrayContaining( [
					'--wp-admin-theme-color',
					'--wp-admin-theme-color--rgb',
					'--wp-admin-theme-color-darker-10',
					'--wp-admin-theme-color-darker-20',
				] )
			);
		} );

		it( 'does not emit `--wp-admin-theme-color*` overrides when only `color.background` differs', () => {
			const { result } = renderHook( () =>
				useThemeProviderStyles( {
					color: { background: '#222222' },
				} )
			);
			expect( result.current.themeProviderStyles ).toBeDefined();
			expect(
				Object.keys( result.current.themeProviderStyles ?? {} )
			).toEqual(
				expect.not.arrayContaining( [ '--wp-admin-theme-color' ] )
			);
		} );

		it( 'emits overrides when a nested provider resets a setting an ancestor overrode back to the default', () => {
			// A parent set `primary` to `hotpink`; this nested provider resets
			// it to the design system default. The override must still be
			// emitted so it wins over the ancestor's `hotpink` in the cascade.
			const { result } = renderHook(
				() =>
					useThemeProviderStyles( {
						color: { primary: '#3858e9' },
					} ),
				{
					wrapper: withInheritedSettings( {
						color: { primary: 'hotpink' },
					} ),
				}
			);
			expect( result.current.themeProviderStyles ).toBeDefined();
			expect(
				Object.keys( result.current.themeProviderStyles ?? {} )
			).toEqual( expect.arrayContaining( [ '--wp-admin-theme-color' ] ) );
		} );
	} );

	describe( 'when seeds are unparseable', () => {
		it( 'does not silently treat an unparseable `color.primary` as default', () => {
			expect( () =>
				renderHook( () =>
					useThemeProviderStyles( {
						color: { primary: 'not-a-color' },
					} )
				)
			).toThrow();
			// Rendering the throwing hook makes React log the error; assert it
			// so the global jest-console setup does not flag it as unexpected.
			expect( console ).toHaveErrored();
		} );
	} );
} );
