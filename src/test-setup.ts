// Tests assert English text; pin the UI language so the machine's locale does not matter.
// Tests that check Thai pass the language explicitly (translate / translateErrorFor).
import { useSettings } from "./store/settings";

useSettings.setState((s) => ({ settings: { ...s.settings, language: "en" } }));
