import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Loader2, AlertCircle, Calendar, Sun, X, Utensils, Info } from 'lucide-react';

const Recommendations = () => {
    const [view, setView] = useState('daily');
    const [recommendations, setRecommendations] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedFood, setSelectedFood] = useState(null);
    const navigate = useNavigate();

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const profileRes = await axios.get("http://localhost:5000/api/users/profile", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const currentUser = profileRes.data.user;
            setUser(currentUser);

            if (!currentUser || !currentUser.dosha) {
                setLoading(false);
                return;
            }

            // The backend now gets the dosha from the token automatically.
            const endpoint = `http://localhost:5000/api/recommendations/${view}`;
            // const endpoint = `http://localhost:5000/api/recommendations/${view}?dosha=${currentUser.dosha}`;
            const recRes = await axios.get(endpoint, {
                 headers: { Authorization: `Bearer ${token}` },
            });
            setRecommendations(recRes.data);

        } catch (err) {
            console.error("Error fetching data:", err);
            setError("Could not load recommendations. Please try again later.");
             if(err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    }, [navigate, view]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const renderTable = (data) => {
        if (!data || data.length === 0) {
            return (
                <p className="text-center text-gray-500 italic">No recommendations found for this period.</p>
            );
        }
        return (
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                Time
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                Food Recommendation
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {data.map((slot, index) => (
                            <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap align-top">
                                    <div className="text-sm font-medium text-gray-900">{slot.time}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <ul className="space-y-2">
                                        {slot.items.length > 0 ? (
                                            slot.items.map((item, i) => (
                                                <li key={i} onClick={() => setSelectedFood(item)} className="cursor-pointer text-sm text-gray-700 hover:text-emerald-700 transition-colors duration-200">
                                                    <span className="font-semibold hover:underline flex items-center gap-2">
                                                      <Utensils className="w-4 h-4 flex-shrink-0" />
                                                      {item.food}
                                                    </span>
                                                </li>
                                            ))
                                        ) : (
                                            <li className="text-sm text-gray-500 italic">No specific recommendations.</li>
                                        )}
                                    </ul>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderDaily = () => {
        if (!recommendations?.dailyRecommendations) return null;
        return renderTable(recommendations.dailyRecommendations);
    };

    const renderWeekly = () => {
        if (!recommendations?.weeklyRecommendations) return null;
        return (
            <div className="space-y-8">
                {recommendations.weeklyRecommendations.map((day, index) => (
                    <div key={index}>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">{day.day}</h3>
                        {renderTable(day.daily)}
                    </div>
                ))}
            </div>
        );
    };

    const renderFoodCard = () => {
        if (!selectedFood) return null;

        const { food, nutrients, benefit, type, tastes, calories } = selectedFood;

        if (!food || !nutrients || !benefit || !type || !tastes || !calories) {
            console.error("Missing data for selected food item:", selectedFood);
            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg relative text-center">
                        <button onClick={() => setSelectedFood(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
                            <X size={24} />
                        </button>
                        <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                        <h3 className="text-xl font-bold text-gray-800">Data Missing</h3>
                        <p className="text-gray-600 mt-2">Could not display details for this food item. Please try another one or check the data source.</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg relative">
                    <button onClick={() => setSelectedFood(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                    <div className="text-center mb-6">
                        <h3 className="text-3xl font-extrabold text-emerald-800 mb-1">{food}</h3>
                        <p className="text-lg text-gray-700 italic">"{benefit}"</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-6">
                        <div className="bg-emerald-50 p-3 rounded-md border border-emerald-100 flex items-center justify-center">
                            <span className="font-semibold text-emerald-700">Type:</span>&nbsp;{type}
                        </div>
                        <div className="bg-emerald-50 p-3 rounded-md border border-emerald-100 flex items-center justify-center">
                            <span className="font-semibold text-emerald-700">Calories:</span>&nbsp;{calories}
                        </div>
                    </div>
                    
                    <div className="bg-gray-100 rounded-lg p-4 mb-6">
                        <h4 className="font-bold text-gray-800 mb-2">Nutritional Information:</h4>
                        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-700">
                            {Object.entries(nutrients).map(([key, value]) => (
                                <li key={key} className="flex justify-between items-center">
                                    <span className="capitalize font-medium">{key}:</span>
                                    <span>{value}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                        <h4 className="font-bold text-emerald-800 mb-2 flex items-center gap-2">
                           Ayurvedic Tastes:
                        </h4>
                        <p className="text-sm text-gray-700 italic">{tastes.join(', ')}</p>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-gray-800 mb-2">Your Wellness Plan</h1>
                    {user?.dosha ? (
                        <p className="text-lg text-gray-600">Personalized food recommendations for your <span className="font-bold text-emerald-600">{user.dosha}</span> dosha.</p>
                    ) : (
                        <p className="text-lg text-gray-600">Discover your personalized food plan by taking the Dosha quiz.</p>
                    )}
                </div>

                {error && (
                    <div className="flex items-center gap-3 bg-red-50 text-red-800 p-4 rounded-lg mb-6 max-w-4xl mx-auto">
                        <AlertCircle />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
                    </div>
                ) : user && user.dosha ? (
                    <>
                        <div className="flex justify-center mb-8 bg-gray-200 p-1 rounded-full w-fit mx-auto">
                            <button
                                onClick={() => setView('daily')}
                                className={`px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 ${
                                    view === 'daily' ? 'bg-white text-emerald-700 shadow' : 'text-gray-600 hover:text-gray-800'
                                }`}
                            >
                                <Sun size={18}/> Daily
                            </button>
                            <button
                                onClick={() => setView('weekly')}
                                className={`px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 ${
                                    view === 'weekly' ? 'bg-white text-emerald-700 shadow' : 'text-gray-600 hover:text-gray-800'
                                }`}
                            >
                                <Calendar size={18}/> Weekly
                            </button>
                        </div>
                        {view === 'daily' ? renderDaily() : renderWeekly()}
                    </>
                ) : (
                    <div className="text-center bg-white p-12 rounded-2xl shadow-md border max-w-lg mx-auto">
                        <Info className="mx-auto h-12 w-12 text-blue-500" />
                        <h3 className="mt-4 text-xl font-medium text-gray-900">Discover Your Personalized Plan</h3>
                        <p className="mt-2 text-gray-500">You haven't taken the Dosha quiz yet. Take the quiz to unlock food recommendations tailored just for you.</p>
                        <Link to="/quiz" className="mt-6 inline-block bg-emerald-600 text-white font-semibold py-2.5 px-8 rounded-lg shadow-md hover:bg-emerald-700 transition-colors">
                            Take the Quiz
                        </Link>
                    </div>
                )}
            </div>
            {renderFoodCard()}
        </div>
    );
}

export default Recommendations;