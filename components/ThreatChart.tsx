
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { time: '10:00', threats: 12 },
  { time: '10:05', threats: 15 },
  { time: '10:10', threats: 28 },
  { time: '10:15', threats: 18 },
  { time: '10:20', threats: 45 },
  { time: '10:25', threats: 32 },
  { time: '10:30', threats: 24 },
  { time: '10:35', threats: 19 },
];

const ThreatChart: React.FC = () => {
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 h-[300px]">
      <h3 className="text-gray-300 font-medium mb-4">Threat Detection Activity</h3>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorThreat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px' }}
            itemStyle={{ color: '#ef4444' }}
          />
          <Area type="monotone" dataKey="threats" stroke="#ef4444" fillOpacity={1} fill="url(#colorThreat)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ThreatChart;
