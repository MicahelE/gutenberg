/**
 * External dependencies
 */
import clsx from 'clsx';

/**
 * WordPress dependencies
 */
import {
	__experimentalToolsPanelItem as ToolsPanelItem,
	// eslint-disable-next-line @wordpress/use-recommended-components
	__experimentalHStack as HStack,
	// TODO: Replace this ZStack with ad hoc CSS.
	// eslint-disable-next-line @wordpress/use-recommended-components
	__experimentalZStack as ZStack,
	__experimentalDropdownContentWrapper as DropdownContentWrapper,
	ColorIndicator,
	Flex,
	FlexItem,
	Dropdown,
	Button,
	MenuGroup,
	MenuItem,
	NavigableMenu,
	Tooltip as WCTooltip,
	privateApis as componentsPrivateApis,
} from '@wordpress/components';
import { useMemo, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { reset as resetIcon, caution as cautionIcon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import ColorGradientControl from '../colors-gradients/control';
import { unlock } from '../../lock-unlock';

// eslint-disable-next-line @wordpress/use-recommended-components
const { Tabs } = unlock( componentsPrivateApis );

/**
 * @typedef {Object} DropdownContentProps
 * @property {Array}  tabs                         Tab configurations to render.
 * @property {Object} currentTab                   The currently active tab.
 * @property {string} firstTabKey                  Key of the first tab.
 * @property {Object} firstTab                     Props for the first tab (without its key).
 * @property {Object} colorGradientControlSettings Settings passed to ColorGradientControl.
 */

/**
 * Renders the dropdown content containing the color/gradient picker tabs.
 *
 * @param {DropdownContentProps} props
 */
function DropdownContent( {
	tabs,
	currentTab,
	firstTabKey,
	firstTab,
	colorGradientControlSettings,
} ) {
	return (
		<DropdownContentWrapper paddingSize="none">
			<div className="block-editor-panel-color-gradient-settings__dropdown-content">
				{ tabs.length === 1 && (
					<ColorGradientTab
						key={ firstTabKey }
						{ ...firstTab }
						colorGradientControlSettings={
							colorGradientControlSettings
						}
					/>
				) }
				{ tabs.length > 1 && (
					<Tabs defaultTabId={ currentTab?.key }>
						<Tabs.TabList>
							{ tabs.map( ( tab ) => (
								<Tabs.Tab key={ tab.key } tabId={ tab.key }>
									{ tab.label }
								</Tabs.Tab>
							) ) }
						</Tabs.TabList>

						{ tabs.map( ( tab ) => {
							const { key: tabKey, ...restTabProps } = tab;
							return (
								<Tabs.TabPanel
									key={ tabKey }
									tabId={ tabKey }
									focusable={ false }
								>
									<ColorGradientTab
										key={ tabKey }
										{ ...restTabProps }
										colorGradientControlSettings={
											colorGradientControlSettings
										}
									/>
								</Tabs.TabPanel>
							);
						} ) }
					</Tabs>
				) }
			</div>
		</DropdownContentWrapper>
	);
}

const popoverProps = {
	placement: 'left-start',
	offset: 36,
	shift: true,
};

const LabeledColorIndicators = ( { indicators, label } ) => (
	<HStack justify="flex-start">
		<ZStack isLayered={ false } offset={ -8 }>
			{ indicators.map( ( indicator, index ) => (
				<Flex key={ index } expanded={ false }>
					<ColorIndicator colorValue={ indicator } />
				</Flex>
			) ) }
		</ZStack>
		<FlexItem className="block-editor-panel-color-gradient-settings__color-name">
			{ label }
		</FlexItem>
	</HStack>
);

function ColorGradientTab( {
	isGradient,
	inheritedValue,
	inheritedSlug,
	userValue,
	setValue,
	colorGradientControlSettings,
} ) {
	return (
		<ColorGradientControl
			{ ...colorGradientControlSettings }
			showTitle={ false }
			enableAlpha
			__experimentalIsRenderedInSidebar
			colorValue={ isGradient ? undefined : inheritedValue }
			colorSlug={ isGradient ? undefined : inheritedSlug }
			gradientValue={ isGradient ? inheritedValue : undefined }
			onColorChange={ isGradient ? undefined : setValue }
			onGradientChange={ isGradient ? setValue : undefined }
			clearable={ inheritedValue === userValue }
			headingLevel={ 3 }
		/>
	);
}

/**
 * Renders the contrast warning indicator and its actions menu.
 *
 * Shown in place of the reset button when a color selection results in
 * insufficient contrast. The trigger displays a caution icon and opens a
 * menu offering actions to adjust or reset the color; the full warning
 * message is shown as a tooltip on the adjust action.
 *
 * Modeled on the Global Styles inheritance actions dropdown so that, when
 * the reset affordance becomes a shared actions menu, the warning state
 * can fold into the same control.
 *
 * @param {Object}   props
 * @param {string}   props.label           The color control's label.
 * @param {string}   props.contrastWarning The contrast warning message.
 * @param {Function} props.onAdjustColor   Opens the color picker popover.
 * @param {Function} props.onReset         Resets the color value.
 */
function ContrastWarningDropdown( {
	label,
	contrastWarning,
	onAdjustColor,
	onReset,
} ) {
	// Anchor the menu to the trigger button itself; without an explicit
	// anchor the popover attaches to the dropdown's wrapper element.
	const [ popoverAnchor, setPopoverAnchor ] = useState( null );
	const warningPopoverProps = useMemo(
		() => ( {
			anchor: popoverAnchor,
			placement: 'bottom-end',
			// Override the 13px Dropdown default so the menu sits flush
			// against the trigger.
			offset: 0,
		} ),
		[ popoverAnchor ]
	);
	return (
		<Dropdown
			className="block-editor-panel-color-gradient-settings__contrast-warning"
			contentClassName="block-editor-panel-color-gradient-settings__contrast-warning-content"
			popoverProps={ warningPopoverProps }
			renderToggle={ ( { isOpen, onToggle } ) => (
				<Button
					__next40pxDefaultSize
					size="small"
					ref={ setPopoverAnchor }
					icon={ cautionIcon }
					label={ sprintf(
						// translators: %s: The color control's label, e.g. "Text", "Background".
						__( '%s options' ),
						label
					) }
					aria-haspopup="menu"
					aria-expanded={ isOpen }
					onClick={ onToggle }
				/>
			) }
			renderContent={ ( { onClose } ) => (
				<NavigableMenu role="menu">
					<MenuGroup>
						<WCTooltip text={ contrastWarning }>
							<MenuItem
								icon={ cautionIcon }
								iconPosition="right"
								onClick={ () => {
									onClose();
									onAdjustColor();
								} }
							>
								{ __( 'Adjust color' ) }
							</MenuItem>
						</WCTooltip>
						<MenuItem
							onClick={ () => {
								onClose();
								onReset();
							} }
						>
							{ __( 'Reset' ) }
						</MenuItem>
					</MenuGroup>
				</NavigableMenu>
			) }
		/>
	);
}

// Renders a ToolsPanelItem that opens a dropdown containing one or more
// color/gradient pickers. Shared between the Color, Background, and
// Typography panels for consistent color-style controls.
export default function ColorGradientDropdownItem( {
	label,
	hasValue,
	resetValue,
	isShownByDefault,
	indicators,
	tabs,
	colorGradientControlSettings,
	panelId,
	contrastWarning,
	className = 'block-editor-tools-panel-color-gradient-settings__item',
} ) {
	const currentTab = tabs.find( ( tab ) => tab.userValue !== undefined );
	const { key: firstTabKey, ...firstTab } = tabs[ 0 ] ?? {};
	const colorGradientDropdownButtonRef = useRef( undefined );
	return (
		<ToolsPanelItem
			className={ clsx( 'block-editor-color-gradient-item', className ) }
			hasValue={ hasValue }
			label={ label }
			onDeselect={ resetValue }
			isShownByDefault={ isShownByDefault }
			panelId={ panelId }
		>
			<Dropdown
				popoverProps={ popoverProps }
				className="block-editor-tools-panel-color-gradient-settings__dropdown"
				renderToggle={ ( { onToggle, isOpen } ) => {
					const toggleProps = {
						onClick: onToggle,
						className: clsx(
							'block-editor-panel-color-gradient-settings__dropdown',
							{ 'is-open': isOpen }
						),
						'aria-expanded': isOpen,
						ref: colorGradientDropdownButtonRef,
					};

					return (
						<>
							<Button { ...toggleProps } __next40pxDefaultSize>
								<LabeledColorIndicators
									indicators={ indicators }
									label={ label }
								/>
							</Button>
							{ hasValue() &&
								( contrastWarning ? (
									<ContrastWarningDropdown
										label={ label }
										contrastWarning={ contrastWarning }
										onAdjustColor={ () => {
											if ( ! isOpen ) {
												onToggle();
											}
										} }
										onReset={ () => {
											resetValue();
											if ( isOpen ) {
												onToggle();
											}
											// Return focus to parent button
											colorGradientDropdownButtonRef.current?.focus();
										} }
									/>
								) : (
									<Button
										__next40pxDefaultSize
										label={ __( 'Reset' ) }
										className="block-editor-panel-color-gradient-settings__reset"
										size="small"
										icon={ resetIcon }
										onClick={ () => {
											resetValue();
											if ( isOpen ) {
												onToggle();
											}
											// Return focus to parent button
											colorGradientDropdownButtonRef.current?.focus();
										} }
									/>
								) ) }
						</>
					);
				} }
				renderContent={ () => (
					<DropdownContent
						tabs={ tabs }
						currentTab={ currentTab }
						firstTabKey={ firstTabKey }
						firstTab={ firstTab }
						colorGradientControlSettings={
							colorGradientControlSettings
						}
					/>
				) }
			/>
		</ToolsPanelItem>
	);
}
