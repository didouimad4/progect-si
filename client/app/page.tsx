export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        
        {/* TEXT */}
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Transport & Delivery System
          </h1>

          <p className="text-lg text-gray-600 mb-6">
            A simple and efficient solution to manage shipments, deliveries and
            customer satisfaction.
          </p>

          <p className="text-sm text-gray-500">
            Fast • Reliable • Secure
          </p>
        </div>

        {/* IMAGE */}
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7"
            alt="Delivery"
            className="w-full h-[320px] object-cover rounded-2xl shadow-lg"
          />
        </div>
      </div>
    </div>
  );
}
