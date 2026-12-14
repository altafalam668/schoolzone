
import { useEffect, useState } from "react";

export default function Settings() {
  const [settings, setSettings] = useState({
    schoolName: "Schoolzone",
    logo: "",
    address: "",
    phone: "",
    email: "",
    academicYear: "2026-2027",
    sessionStart: "",
    sessionEnd: "",
    adminName: "Administrator",
    adminPhone: "",
    adminEmail: "",
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem("schoolzone_settings");

    if (savedSettings) {
      try {
        setSettings((prev) => ({
          ...prev,
          ...JSON.parse(savedSettings),
        }));
      } catch {
        console.error("Could not load school settings");
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Logo size should be less than 1 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setSettings((prev) => ({
        ...prev,
        logo: reader.result,
      }));
      setSaved(false);
    };

    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(
        "schoolzone_settings",
        JSON.stringify(settings)
      );

      setSaved(true);
    } catch {
      alert("Unable to save settings. Try a smaller logo.");
    }
  };

  const inputClass =
    "w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition";

  const labelClass = "block text-sm font-medium text-gray-700 mb-2";

  const sectionClass =
    "bg-white rounded-xl border border-gray-200 p-6 shadow-sm";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500 mt-1">
          Manage your school information and preferences.
        </p>
      </div>

      {/* School Information */}
      <section className={sectionClass}>
        <h2 className="text-lg font-semibold text-gray-800 mb-5">
          School Information
        </h2>

        <div className="flex flex-col sm:flex-row gap-6 mb-6">
          <div>
            <p className={labelClass}>School Logo</p>

            <div className="w-24 h-24 rounded-xl border border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt="School Logo"
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-gray-400 text-sm">No Logo</span>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleLogo}
              className="mt-3 text-sm w-full"
            />
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className={labelClass}>School Name</label>
              <input
                className={inputClass}
                name="schoolName"
                value={settings.schoolName}
                onChange={handleChange}
                placeholder="Enter school name"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>School Address</label>
              <textarea
                className={inputClass}
                name="address"
                value={settings.address}
                onChange={handleChange}
                placeholder="Enter school address"
                rows="3"
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                className={inputClass}
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                className={inputClass}
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="Enter school email"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Academic Settings */}
      <section className={sectionClass}>
        <h2 className="text-lg font-semibold text-gray-800 mb-5">
          Academic Settings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>Academic Year</label>
            <input
              className={inputClass}
              name="academicYear"
              value={settings.academicYear}
              onChange={handleChange}
              placeholder="2026-2027"
            />
          </div>

          <div>
            <label className={labelClass}>Session Start Date</label>
            <input
              className={inputClass}
              type="date"
              name="sessionStart"
              value={settings.sessionStart}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className={labelClass}>Session End Date</label>
            <input
              className={inputClass}
              type="date"
              name="sessionEnd"
              value={settings.sessionEnd}
              onChange={handleChange}
            />
          </div>
        </div>
      </section>

      {/* Admin Profile */}
      <section className={sectionClass}>
        <h2 className="text-lg font-semibold text-gray-800 mb-5">
          Admin Profile
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Admin Name</label>
            <input
              className={inputClass}
              name="adminName"
              value={settings.adminName}
              onChange={handleChange}
              placeholder="Enter admin name"
            />
          </div>

          <div>
            <label className={labelClass}>Contact Number</label>
            <input
              className={inputClass}
              name="adminPhone"
              value={settings.adminPhone}
              onChange={handleChange}
              placeholder="Enter contact number"
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Admin Email</label>
            <input
              className={inputClass}
              type="email"
              name="adminEmail"
              value={settings.adminEmail}
              onChange={handleChange}
              placeholder="Enter admin email"
            />
          </div>
        </div>
      </section>

      {/* Save Button */}
      <div className="flex justify-end items-center gap-4">
        {saved && (
          <span className="text-green-600 text-sm font-medium">
            Settings saved successfully!
          </span>
        )}

        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
