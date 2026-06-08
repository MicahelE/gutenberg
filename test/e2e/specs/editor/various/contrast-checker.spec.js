/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const WARNING_TEXT = 'This color combination may be hard for people to read';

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

		// The full contrast warning notice is rendered beneath the text color
		// control in the Typography panel and under all controls in the
		// Background panel, visible without opening the popovers.
		const typographyWarning = typographyPanel.locator(
			'.block-editor-contrast-checker'
		);
		const backgroundWarning = backgroundPanel.locator(
			'.block-editor-contrast-checker'
		);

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

		// The warning notice should appear in both panels even with the
		// popovers closed.
		await expect( typographyWarning ).toBeVisible();
		await expect( backgroundWarning ).toBeVisible();
		await expect( typographyWarning ).toContainText( WARNING_TEXT );
		await expect( backgroundWarning ).toContainText( WARNING_TEXT );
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

		const typographyWarning = typographyPanel.locator(
			'.block-editor-contrast-checker'
		);
		const backgroundWarning = backgroundPanel.locator(
			'.block-editor-contrast-checker'
		);

		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();

		// Close the text color popover before opening background.
		await textButton.click();
		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'White' } ).click();
		await backgroundButton.click();

		// Warning should not appear in either panel — contrast is sufficient.
		await expect( typographyWarning ).toBeHidden();
		await expect( backgroundWarning ).toBeHidden();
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

		const typographyWarning = typographyPanel.locator(
			'.block-editor-contrast-checker'
		);
		const backgroundWarning = backgroundPanel.locator(
			'.block-editor-contrast-checker'
		);

		// Set poor contrast: black text on black background.
		await expect( textButton ).toBeVisible();
		await textButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();
		await textButton.click();

		await backgroundButton.click();
		await page.getByRole( 'option', { name: 'Black' } ).click();

		// Verify the warning appears in both panels.
		await expect( typographyWarning ).toBeVisible();
		await expect( backgroundWarning ).toBeVisible();

		// Fix contrast: change background to white while popover is still open.
		await page.getByRole( 'option', { name: 'White' } ).click();

		// Verify the warning disappears once contrast is sufficient.
		await expect( typographyWarning ).toBeHidden();
		await expect( backgroundWarning ).toBeHidden();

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

		const typographyWarning = typographyPanel.locator(
			'.block-editor-contrast-checker'
		);
		const backgroundWarning = backgroundPanel.locator(
			'.block-editor-contrast-checker'
		);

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

		// Verify the warning appears in both panels.
		await expect( typographyWarning ).toBeVisible();
		await expect( backgroundWarning ).toBeVisible();
		await expect( backgroundWarning ).toContainText( WARNING_TEXT );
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

		const typographyWarning = typographyPanel.locator(
			'.block-editor-contrast-checker'
		);
		const backgroundWarning = backgroundPanel.locator(
			'.block-editor-contrast-checker'
		);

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

		// Verify no warning appears in either panel.
		await expect( typographyWarning ).toBeHidden();
		await expect( backgroundWarning ).toBeHidden();
	} );
} );
