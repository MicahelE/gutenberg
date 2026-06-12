/**
 * WordPress dependencies
 */
import { useEffect, useState } from '@wordpress/element';
import { getViewportBreakpoints } from '@wordpress/global-styles-engine';

/**
 * Function to resize the editor window.
 *
 * @param {string} deviceType         Used for determining the size of the container (e.g. Desktop, Tablet, Mobile)
 * @param {Object} [viewportSettings] Optional viewport breakpoint settings.
 *
 * @return {Object} Inline styles to be added to resizable container.
 */
export default function useResizeCanvas( deviceType, viewportSettings ) {
	const [ actualWidth, updateActualWidth ] = useState( window.innerWidth );
	const hasViewportSettings = viewportSettings !== undefined;

	useEffect( () => {
		if ( deviceType === 'Desktop' || hasViewportSettings ) {
			return;
		}

		const resizeListener = () => updateActualWidth( window.innerWidth );
		window.addEventListener( 'resize', resizeListener );

		return () => {
			window.removeEventListener( 'resize', resizeListener );
		};
	}, [ deviceType, hasViewportSettings ] );

	const getCanvasWidth = ( device ) => {
		if ( ! hasViewportSettings ) {
			let deviceWidth;

			/*
			 * Matches the breakpoints in packages/base-styles/_breakpoints.scss,
			 * and breakpoints in packages/compose/src/hooks/use-viewport-match/index.js.
			 * minus 1 to trigger the media query for device preview.
			 */
			switch ( device ) {
				case 'Tablet':
					deviceWidth = 782 - 1; // preview for useViewportMatch( 'medium', '<' )
					break;
				case 'Mobile':
					deviceWidth = 480 - 1; // preview for useViewportMatch( 'mobile', '<' )
					break;
				default:
					return null;
			}

			return deviceWidth < actualWidth ? deviceWidth : actualWidth;
		}

		const breakpoints = getViewportBreakpoints( viewportSettings );
		let previewBreakpoint;

		switch ( device ) {
			case 'Tablet':
				previewBreakpoint = breakpoints.tablet;
				break;
			case 'Mobile':
				previewBreakpoint = breakpoints.mobile;
				break;
		}

		if ( ! previewBreakpoint ) {
			return null;
		}

		return previewBreakpoint;
	};

	const contentInlineStyles = ( device ) => {
		const height = device === 'Mobile' ? '768px' : '1024px';
		const marginVertical = '40px';
		const marginHorizontal = 'auto';
		const width = getCanvasWidth( device );

		switch ( device ) {
			case 'Tablet':
			case 'Mobile':
				return {
					width,
					...( typeof width === 'string'
						? { maxWidth: '100%' }
						: {} ),
					// Keeping margin styles separate to avoid warnings
					// when those props get overridden in the iframe component
					marginTop: marginVertical,
					marginBottom: marginVertical,
					marginLeft: marginHorizontal,
					marginRight: marginHorizontal,
					height,
					overflowY: 'auto',
				};
			default:
				return {
					marginLeft: marginHorizontal,
					marginRight: marginHorizontal,
				};
		}
	};

	return contentInlineStyles( deviceType );
}
