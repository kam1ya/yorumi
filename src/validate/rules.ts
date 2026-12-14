import {
	type APIActionRowComponent,
	type APIApplicationCommandOption,
	type APIEmbed,
	type APIModalInteractionResponseCallbackData,
	type APISelectMenuOption,
	ComponentType,
	type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord-api-types/v10";
import { BaseError } from "../errors.js";
import { DISCORD_LIMITS } from "./limits.js";

/**
 * Validation error thrown when a payload or value violates Discord API constraints.
 */
export class ValidationError extends BaseError {
	public readonly field: string;

	public constructor(message: string, field: string) {
		super(message, { code: "INVALID_OPTIONS" });
		this.field = field;
	}
}

function assertMaxLength(value: string | undefined, max: number, field: string): void {
	if (value !== undefined && value.length > max) {
		throw new ValidationError(
			`${field} exceeds maximum length of ${max} characters (got ${value.length})`,
			field,
		);
	}
}

function assertMaxCount(count: number | undefined, max: number, field: string): void {
	if (count !== undefined && count > max) {
		throw new ValidationError(
			`${field} exceeds maximum count of ${max} items (got ${count})`,
			field,
		);
	}
}

/**
 * Validates that a value is a valid Discord Snowflake string.
 */
export function validateSnowflake(value: string, field = "snowflake"): void {
	if (!DISCORD_LIMITS.snowflakePattern.test(value)) {
		throw new ValidationError(`Invalid snowflake at ${field}: "${value}"`, field);
	}
}

/**
 * Validates message content length.
 */
export function validateMessageContent(content: string | undefined, field = "content"): void {
	assertMaxLength(content, DISCORD_LIMITS.messageContentMaxLength, field);
}

/**
 * Validates a raw `APIEmbed` payload against Discord field and text limits.
 */
export function validateEmbed(payload: APIEmbed, fieldPrefix = "embed"): void {
	assertMaxLength(payload.title, DISCORD_LIMITS.embedTitleMaxLength, `${fieldPrefix}.title`);
	assertMaxLength(
		payload.description,
		DISCORD_LIMITS.embedDescriptionMaxLength,
		`${fieldPrefix}.description`,
	);
	assertMaxCount(
		payload.fields?.length,
		DISCORD_LIMITS.embedFieldsMaxCount,
		`${fieldPrefix}.fields`,
	);

	if (payload.fields) {
		for (const [index, entry] of payload.fields.entries()) {
			assertMaxLength(
				entry.name,
				DISCORD_LIMITS.embedFieldNameMaxLength,
				`${fieldPrefix}.fields[${index}].name`,
			);
			assertMaxLength(
				entry.value,
				DISCORD_LIMITS.embedFieldValueMaxLength,
				`${fieldPrefix}.fields[${index}].value`,
			);
		}
	}
}

/**
 * Validates string select menu options.
 */
export function validateSelectOptions(
	options: readonly APISelectMenuOption[],
	fieldPrefix = "select.options",
): void {
	assertMaxCount(options.length, DISCORD_LIMITS.selectOptionMaxCount, fieldPrefix);

	for (const [index, opt] of options.entries()) {
		assertMaxLength(
			opt.label,
			DISCORD_LIMITS.selectLabelMaxLength,
			`${fieldPrefix}[${index}].label`,
		);
		assertMaxLength(
			opt.value,
			DISCORD_LIMITS.selectValueMaxLength,
			`${fieldPrefix}[${index}].value`,
		);
		assertMaxLength(
			opt.description,
			DISCORD_LIMITS.selectDescriptionMaxLength,
			`${fieldPrefix}[${index}].description`,
		);
	}
}

/**
 * Validates a modal payload (`title`, row count, and text input fields).
 */
export function validateModal(
	payload: APIModalInteractionResponseCallbackData,
	fieldPrefix = "modal",
): void {
	assertMaxLength(
		payload.custom_id,
		DISCORD_LIMITS.textInputCustomIdMaxLength,
		`${fieldPrefix}.custom_id`,
	);
	assertMaxLength(payload.title, DISCORD_LIMITS.modalTitleMaxLength, `${fieldPrefix}.title`);
	assertMaxCount(
		payload.components.length,
		DISCORD_LIMITS.modalMaxRows,
		`${fieldPrefix}.components`,
	);

	for (const [rowIndex, row] of payload.components.entries()) {
		if (row.type !== ComponentType.ActionRow) continue;

		assertMaxCount(
			row.components.length,
			DISCORD_LIMITS.actionRowMaxComponents,
			`${fieldPrefix}.components[${rowIndex}].components`,
		);

		for (const [compIndex, comp] of row.components.entries()) {
			if (comp.type !== ComponentType.TextInput) continue;

			const basePath = `${fieldPrefix}.components[${rowIndex}].components[${compIndex}]`;
			assertMaxLength(
				comp.custom_id,
				DISCORD_LIMITS.textInputCustomIdMaxLength,
				`${basePath}.custom_id`,
			);
			assertMaxLength(comp.label, DISCORD_LIMITS.textInputLabelMaxLength, `${basePath}.label`);
			assertMaxLength(
				comp.placeholder,
				DISCORD_LIMITS.textInputPlaceholderMaxLength,
				`${basePath}.placeholder`,
			);
			assertMaxLength(comp.value, DISCORD_LIMITS.textInputValueMaxLength, `${basePath}.value`);
		}
	}
}

function validateCommandOptionsList(
	options: readonly APIApplicationCommandOption[] | undefined,
	fieldPrefix: string,
): void {
	if (!options) return;
	assertMaxCount(options.length, DISCORD_LIMITS.commandOptionsMaxCount, fieldPrefix);

	for (const [index, opt] of options.entries()) {
		const optPath = `${fieldPrefix}[${index}]`;
		assertMaxLength(opt.name, DISCORD_LIMITS.commandNameMaxLength, `${optPath}.name`);
		assertMaxLength(
			opt.description,
			DISCORD_LIMITS.commandDescriptionMaxLength,
			`${optPath}.description`,
		);

		if ("options" in opt && Array.isArray(opt.options)) {
			validateCommandOptionsList(opt.options, `${optPath}.options`);
		}
	}
}

/**
 * Validates a slash command payload (`name`, `description`, and nested options).
 */
export function validateSlashCommand(
	payload: RESTPostAPIChatInputApplicationCommandsJSONBody,
	fieldPrefix = "command",
): void {
	assertMaxLength(payload.name, DISCORD_LIMITS.commandNameMaxLength, `${fieldPrefix}.name`);
	assertMaxLength(
		payload.description,
		DISCORD_LIMITS.commandDescriptionMaxLength,
		`${fieldPrefix}.description`,
	);
	validateCommandOptionsList(payload.options, `${fieldPrefix}.options`);
}

/**
 * Validates component count inside an action row.
 */
export function validateActionRowCount(
	row: APIActionRowComponent<never>,
	field = "actionRow.components",
): void {
	assertMaxCount(row.components.length, DISCORD_LIMITS.actionRowMaxComponents, field);
}
