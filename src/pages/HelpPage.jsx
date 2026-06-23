export default function HelpPage() {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Help Center</h1>

            <div className="space-y-4">
                <div className="p-4 border rounded-xl">
                    FAQ
                </div>

                <div className="p-4 border rounded-xl">
                    Contact Support
                </div>

                <div className="p-4 border rounded-xl">
                    Report Bug
                </div>

                <div className="p-4 border rounded-xl">
                    Privacy Policy
                </div>
            </div>
        </div>
    );
}