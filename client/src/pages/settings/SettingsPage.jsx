import {
  useState,
} from "react";

import {
  User,
  Palette,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  CheckCircle2,
  Settings2,
} from "lucide-react";


const STORAGE_KEY = "taskflow-settings";


const defaultSettings = {
  profile: {
    displayName: "",
    email: "",
  },

  appearance: {
    compactMode: false,
    reducedMotion: false,
  },

  notifications: {
    taskReminders: true,
    completionUpdates: true,
    productUpdates: false,
  },
};


function getSavedSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return defaultSettings;
    }

    const parsed = JSON.parse(saved);

    return {
      profile: {
        ...defaultSettings.profile,
        ...parsed.profile,
      },

      appearance: {
        ...defaultSettings.appearance,
        ...parsed.appearance,
      },

      notifications: {
        ...defaultSettings.notifications,
        ...parsed.notifications,
      },
    };
  } catch (error) {
    console.error("Unable to read TaskFlow settings:", error);

    return defaultSettings;
  }
}


function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section className="rounded-2xl border border-[#c8cccc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-start gap-3 border-b border-[#c8cccc] pb-5">
        <div className="rounded-xl bg-[#203232]/10 p-3 text-[#203232]">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-[#203232]">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#909999]">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}


function Toggle({
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium text-[#203232]">
          {title}
        </p>

        <p className="mt-1 text-xs text-[#909999]">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#203232]" : "bg-[#c8cccc]"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}


function SettingsInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[#586666]">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm text-[#203232] outline-none transition placeholder:text-[#909999]/60 focus:border-[#203232]"
      />
    </label>
  );
}


export default function SettingsPage() {
  const [settings, setSettings] = useState(getSavedSettings);

  const [saveMessage, setSaveMessage] = useState(
    "Your settings are stored in this browser."
  );

  


  const updateProfile = (field, value) => {
    setSettings((previous) => ({
      ...previous,

      profile: {
        ...previous.profile,
        [field]: value,
      },
    }));
  };


  const updateAppearance = (field, value) => {
    setSettings((previous) => ({
      ...previous,

      appearance: {
        ...previous.appearance,
        [field]: value,
      },
    }));
  };


  const updateNotifications = (field, value) => {
    setSettings((previous) => ({
      ...previous,

      notifications: {
        ...previous.notifications,
        [field]: value,
      },
    }));
  };


  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all TaskFlow settings?"
    );

    if (!confirmed) return;

    setSettings({
      profile: {
        ...defaultSettings.profile,
      },

      appearance: {
        ...defaultSettings.appearance,
      },

      notifications: {
        ...defaultSettings.notifications,
      },
    });

    setSaveMessage("Settings have been reset.");
  };


  const handleSave = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );

      setSaveMessage("Settings saved successfully.");
    } catch (error) {
      console.error("Unable to save settings:", error);

      setSaveMessage("Unable to save settings.");
    }
  };


  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 rounded-full bg-[#203232]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#909999]">
              Workspace / Settings
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-[#203232] sm:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-[#586666]">
            Manage your TaskFlow preferences and experience.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-[#f5f7f7] px-3 py-2">
          <Settings2
            size={17}
            className="text-[#203232]"
          />

          <span className="text-xs font-medium text-[#586666]">
            Preferences
          </span>
        </div>
      </div>


      {/* Save Status */}

      <div className="flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-[#f5f7f7] px-4 py-3">
        <CheckCircle2
          size={17}
          className="shrink-0 text-[#203232]"
        />

        <p className="text-xs font-medium text-[#586666]">
          {saveMessage}
        </p>
      </div>


      {/* Profile Settings */}

      <SettingsSection
        icon={User}
        title="Profile Information"
        description="Manage the local profile information displayed in your workspace."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <SettingsInput
            label="Display Name"
            value={settings.profile.displayName}
            onChange={(value) =>
              updateProfile("displayName", value)
            }
            placeholder="Enter your display name"
          />

          <SettingsInput
            label="Email Address"
            type="email"
            value={settings.profile.email}
            onChange={(value) =>
              updateProfile("email", value)
            }
            placeholder="Enter your email address"
          />
        </div>

        <p className="mt-4 text-xs text-[#909999]">
          These details are stored locally and do not update an authenticated account.
        </p>
      </SettingsSection>


      {/* Appearance Settings */}

      <SettingsSection
        icon={Palette}
        title="Appearance Preferences"
        description="Customize your preferred workspace experience."
      >
        <div className="divide-y divide-[#c8cccc]">
          <Toggle
            title="Compact Mode"
            description="Save this preference for a future compact workspace layout."
            checked={settings.appearance.compactMode}
            onChange={(value) =>
              updateAppearance("compactMode", value)
            }
          />

          <Toggle
            title="Reduced Motion"
            description="Save your preference for reduced animations."
            checked={settings.appearance.reducedMotion}
            onChange={(value) =>
              updateAppearance("reducedMotion", value)
            }
          />
        </div>

        <p className="mt-3 text-xs text-[#909999]">
          These preferences are stored now; applying them across the entire interface will be implemented in a later UI enhancement.
        </p>
      </SettingsSection>


      {/* Notification Settings */}

      <SettingsSection
        icon={Bell}
        title="Notification Preferences"
        description="Choose which types of notifications you prefer."
      >
        <div className="divide-y divide-[#c8cccc]">
          <Toggle
            title="Task Reminders"
            description="Preference for reminders about upcoming task deadlines."
            checked={settings.notifications.taskReminders}
            onChange={(value) =>
              updateNotifications("taskReminders", value)
            }
          />

          <Toggle
            title="Completion Updates"
            description="Preference for task completion notifications."
            checked={settings.notifications.completionUpdates}
            onChange={(value) =>
              updateNotifications("completionUpdates", value)
            }
          />

          <Toggle
            title="Product Updates"
            description="Preference for new features and product announcements."
            checked={settings.notifications.productUpdates}
            onChange={(value) =>
              updateNotifications("productUpdates", value)
            }
          />
        </div>

        <p className="mt-3 text-xs text-[#909999]">
          These are saved preferences only. Actual notification delivery will be added later.
        </p>
      </SettingsSection>


      {/* Security Settings */}

      <SettingsSection
        icon={ShieldCheck}
        title="Security & Account"
        description="Manage your account security and preferences."
      >
        <div className="rounded-xl border border-[#c8cccc] bg-[#f5f7f7] p-4">
          <p className="text-sm font-medium text-[#203232]">
            Authentication enabled
          </p>

          <p className="mt-2 text-xs leading-6 text-[#586666]">
            Your account is protected by authentication. Additional account management features are not available yet.
          </p>
        </div>
      </SettingsSection>


      {/* Actions */}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm font-medium text-[#586666] shadow-sm transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
        >
          <RotateCcw size={16} />
          Reset Settings
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#586666]"
        >
          <Save size={16} />
          Save Preferences
        </button>
      </div>

    </div>
  );
}
