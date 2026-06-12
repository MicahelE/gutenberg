/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

// Per-context warning messages rendered inside the color popover's notice.
const TEXT_CONTRAST_WARNING =
	'This color has poor contrast against the background.';
const BACKGROUND_CONTRAST_WARNING = 'This color combination has poor contrast.';

// Selector for the "Low contrast" status badge shown on a color control's
// toggle when its selection has insufficient contrast. It is the at-a-glance
// panel-level indicator; the full warning message is rendered inside the
// color popover.
const BADGE_SELECTOR =
	'.block-editor-panel-color-gradient-settings__contrast-badge';
// Selector for the full warning notice rendered within the color popover.
const POPOVER_NOTICE_SELECTOR =
	'.block-editor-panel-color-gradient-settings__contrast-notice';

test.describe( 'Contrast Checker', () => {
	test.beforeEach( async ( { admin } ) => {
		await admin.createNewPost();
	} );

	test( 'should show warning in both the Typography and Background panels for insufficient contrast', async ( {
		editor,
		page,
	} ) => {
		await editor.openDocumentSettingsSidebar();

		await editor.insertBlock( {
			name: 'core/paragraph',
			attributes: { content: 'Black text on Black background' },
		} );

		const editorSettings = page.getByRole( 'region', {
			name: 'Editor settings',
		} );

		const typographyPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Typography' } ),
			} );
		const backgroundPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Background' } ),
			} );

		const textButton = typographyPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		const backgroundButton = backgroundPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );

		// The "Low contrast" badge replaces the reset button on the affected
		// color control in each panel, visible without opening the popovers.
		const typographyBadge = typographyPanel.locator( BADGE_SELECTOR );
		const backgroundBadge = backgroundPanel.locator( BADGE_SELECTOR );

		// Set text color to black.
		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		// Close the text color popover before opening background.
		await textButton.click();

		// Open background color popover and set to black.
		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		// Close the background color popover.
		await backgroundButton.click();

		// The badge should appear on both color controls even with the
		// popovers closed.
		await expect( typographyBadge ).toBeVisible();
		await expect( backgroundBadge ).toBeVisible();
		await expect( typographyBadge ).toContainText( 'Low contrast' );
		await expect( backgroundBadge ).toContainText( 'Low contrast' );

		// The full warning message is shown inside the color popover.
		await textButton.click();
		await expect( page.locator( POPOVER_NOTICE_SELECTOR ) ).toContainText(
			TEXT_CONTRAST_WARNING
		);
		await textButton.click();
	} );

	test( 'should not show warning for sufficient contrast', async ( {
		editor,
		page,
	} ) => {
		await editor.openDocumentSettingsSidebar();

		await editor.insertBlock( {
			name: 'core/paragraph',
			attributes: { content: 'Black text on White background' },
		} );

		const editorSettings = page.getByRole( 'region', {
			name: 'Editor settings',
		} );

		const typographyPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Typography' } ),
			} );
		const backgroundPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Background' } ),
			} );

		const textButton = typographyPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		const backgroundButton = backgroundPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );

		const typographyBadge = typographyPanel.locator( BADGE_SELECTOR );
		const backgroundBadge = backgroundPanel.locator( BADGE_SELECTOR );

		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();

		// Close the text color popover before opening background.
		await textButton.click();
		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'White' } ).click();
		await backgroundButton.click();

		// No badge should appear on either control — contrast is sufficient.
		await expect( typographyBadge ).toBeHidden();
		await expect( backgroundBadge ).toBeHidden();
	} );

	test( 'should hide warning when contrast is fixed', async ( {
		editor,
		page,
	} ) => {
		await editor.openDocumentSettingsSidebar();

		await editor.insertBlock( {
			name: 'core/paragraph',
			attributes: { content: 'Text with poor contrast' },
		} );

		const editorSettings = page.getByRole( 'region', {
			name: 'Editor settings',
		} );

		const typographyPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Typography' } ),
			} );
		const backgroundPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Background' } ),
			} );

		const textButton = typographyPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		const backgroundButton = backgroundPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );

		const typographyBadge = typographyPanel.locator( BADGE_SELECTOR );
		const backgroundBadge = backgroundPanel.locator( BADGE_SELECTOR );

		// Set poor contrast: black text on black background.
		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		await textButton.click();

		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();

		// Verify the badge appears on both color controls.
		await expect( typographyBadge ).toBeVisible();
		await expect( backgroundBadge ).toBeVisible();

		// Fix contrast: change background to white while popover is still open.
		await page.getByRole( 'option', { name: 'White' } ).click();

		// Verify the badge disappears once contrast is sufficient.
		await expect( typographyBadge ).toBeHidden();
		await expect( backgroundBadge ).toBeHidden();

		await backgroundButton.click();
	} );

	test( 'should show warning for insufficient contrast on buttons', async ( {
		editor,
		page,
	} ) => {
		await editor.openDocumentSettingsSidebar();

		// Insert a button block.
		await editor.insertBlock( { name: 'core/buttons' } );
		await page.keyboard.type( 'Button text' );

		const editorSettings = page.getByRole( 'region', {
			name: 'Editor settings',
		} );

		const typographyPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Typography' } ),
			} );
		const backgroundPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Background' } ),
			} );

		const typographyBadge = typographyPanel.locator( BADGE_SELECTOR );
		const backgroundBadge = backgroundPanel.locator( BADGE_SELECTOR );

		const textButton = typographyPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		await textButton.click();

		// Set background to black (poor contrast with black text).
		const backgroundButton = backgroundPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		await backgroundButton.click();

		// Verify the badge appears on both color controls.
		await expect( typographyBadge ).toBeVisible();
		await expect( backgroundBadge ).toBeVisible();

		// The full warning message is shown inside the color popover.
		await backgroundButton.click();
		await expect( page.locator( POPOVER_NOTICE_SELECTOR ) ).toContainText(
			BACKGROUND_CONTRAST_WARNING
		);
		await backgroundButton.click();
	} );

	test( 'should not show warning for sufficient contrast on buttons', async ( {
		editor,
		page,
	} ) => {
		await editor.openDocumentSettingsSidebar();

		// Insert a button block.
		await editor.insertBlock( { name: 'core/buttons' } );
		await page.keyboard.type( 'Button text' );

		const editorSettings = page.getByRole( 'region', {
			name: 'Editor settings',
		} );

		const typographyPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Typography' } ),
			} );
		const backgroundPanel = editorSettings
			.locator( '.components-tools-panel' )
			.filter( {
				has: page.getByRole( 'heading', { name: 'Background' } ),
			} );

		const typographyBadge = typographyPanel.locator( BADGE_SELECTOR );
		const backgroundBadge = backgroundPanel.locator( BADGE_SELECTOR );

		const textButton = typographyPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		await textButton.click();

		// Set background to white (good contrast with black text).
		const backgroundButton = backgroundPanel.getByRole( 'button', {
			name: 'Color',
			exact: true,
		} );
		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'White' } ).click();
		await backgroundButton.click();

		// No badge should appear on either control — contrast is sufficient.
		await expect( typographyBadge ).toBeHidden();
		await expect( backgroundBadge ).toBeHidden();
	} );
} );
