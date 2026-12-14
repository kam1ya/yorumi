/**
 * Discord API payload length and count limits used by client-side validators.
 */
export interface DiscordLimits {
	readonly snowflakePattern: RegExp;
	readonly messageContentMaxLength: number;
	readonly embedTitleMaxLength: number;
	readonly embedDescriptionMaxLength: number;
	readonly embedFieldNameMaxLength: number;
	readonly embedFieldValueMaxLength: number;
	readonly embedFieldsMaxCount: number;
	readonly actionRowMaxComponents: number;
	readonly buttonLabelMaxLength: number;
	readonly buttonCustomIdMaxLength: number;
	readonly selectOptionMaxCount: number;
	readonly selectLabelMaxLength: number;
	readonly selectValueMaxLength: number;
	readonly selectDescriptionMaxLength: number;
	readonly modalTitleMaxLength: number;
	readonly modalMaxRows: number;
	readonly textInputLabelMaxLength: number;
	readonly textInputCustomIdMaxLength: number;
	readonly textInputPlaceholderMaxLength: number;
	readonly textInputValueMaxLength: number;
	readonly commandNameMaxLength: number;
	readonly commandDescriptionMaxLength: number;
	readonly commandOptionsMaxCount: number;
}

/**
 * Discord API payload length and count limits used by client-side validators.
 */
export const DISCORD_LIMITS: DiscordLimits = {
	snowflakePattern: /^\d{17,20}$/,
	messageContentMaxLength: 2000,
	embedTitleMaxLength: 256,
	embedDescriptionMaxLength: 4096,
	embedFieldNameMaxLength: 256,
	embedFieldValueMaxLength: 1024,
	embedFieldsMaxCount: 25,
	actionRowMaxComponents: 5,
	buttonLabelMaxLength: 80,
	buttonCustomIdMaxLength: 100,
	selectOptionMaxCount: 25,
	selectLabelMaxLength: 100,
	selectValueMaxLength: 100,
	selectDescriptionMaxLength: 100,
	modalTitleMaxLength: 45,
	modalMaxRows: 5,
	textInputLabelMaxLength: 45,
	textInputCustomIdMaxLength: 100,
	textInputPlaceholderMaxLength: 100,
	textInputValueMaxLength: 4000,
	commandNameMaxLength: 32,
	commandDescriptionMaxLength: 100,
	commandOptionsMaxCount: 25,
};
