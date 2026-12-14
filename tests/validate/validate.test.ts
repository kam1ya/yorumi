import { TextInputStyle } from "discord-api-types/v10";
import { describe, expect, it } from "vitest";
import {
	actionRow,
	embed,
	integerOption,
	modal,
	slashCommand,
	textInput,
} from "../../src/builders/index.js";
import {
	ValidationError,
	validateEmbed,
	validateMessageContent,
	validateModal,
	validateSlashCommand,
	validateSnowflake,
} from "../../src/validate/index.js";

describe("validate", () => {
	it("validates snowflakes and message content length", () => {
		expect(() => validateSnowflake("175928847299117063")).not.toThrow();
		expect(() => validateSnowflake("bad-id")).toThrow(ValidationError);

		expect(() => validateMessageContent("hello")).not.toThrow();
		expect(() => validateMessageContent("a".repeat(2001))).toThrow(ValidationError);
	});

	it("validates embed, modal, and slash command payloads", () => {
		const validEmbed = embed({ title: "OK", description: "All good" });
		expect(() => validateEmbed(validEmbed)).not.toThrow();

		const longTitleEmbed = embed({ title: "x".repeat(257) });
		expect(() => validateEmbed(longTitleEmbed)).toThrow(ValidationError);

		const validModal = modal({
			customId: "m1",
			title: "Form",
			rows: [
				actionRow({
					components: [
						textInput({
							customId: "f1",
							label: "Note",
							style: TextInputStyle.Short,
						}),
					],
				}) as never,
			],
		});
		expect(() => validateModal(validModal)).not.toThrow();

		const cmd = slashCommand({
			name: "ping",
			description: "Check latency",
			options: [integerOption({ name: "count", description: "Times" })],
		});
		expect(() => validateSlashCommand(cmd)).not.toThrow();
	});
});
