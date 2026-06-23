export default function SettingsPage() {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Settings</h1>

            <div className="space-y-4">
                <div className="p-4 border rounded-xl">
                    <h2 className="font-semibold">Notifications</h2>
                    <p className="text-sm text-gray-500">
                        Manage app notifications
                    </p>
                </div>

                <div className="p-4 border rounded-xl">
                    <h2 className="font-semibold">Theme</h2>
                    <p className="text-sm text-gray-500">
                        Light / Dark mode
                    </p>
                </div>

                <div className="p-4 border rounded-xl">
                    <h2 className="font-semibold">Privacy</h2>
                    <p className="text-sm text-gray-500">
                        Manage your account privacy
                    </p>
                </div>

                <div className="p-4 border rounded-xl">
                    <h2 className="font-semibold">Language</h2>
                    <p className="text-sm text-gray-500">
                        Change application language
                    </p>
                </div>
            </div>
        </div>
    );
}