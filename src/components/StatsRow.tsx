import React, { useState, useEffect } from 'react';
import { Users, Award, Database, TrendingUp } from 'lucide-react';

export default function StatsRow() {
  const [counts, setCounts] = useState({
    activeKeys: 0,
    shardsMinted: 0,
    totalPools: 0,
    totalRevenue: 0
  });

  const finalCounts = {
    activeKeys: 12847,
    shardsMinted: 3421,
    totalPools: 156,
    totalRevenue: 847
  };

  // Count up animation
  useEffect(() => {
    const duration = 2000; // 2 seconds
    const steps = 60;
    const stepDuration = duration / steps;

    const counters = Object.keys(finalCounts) as Array<keyof typeof finalCounts>;
    
    counters.forEach((key) => {
      const finalValue = finalCounts[key];
      const increment = finalValue / steps;
      let currentValue = 0;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        currentValue = Math.min(currentValue + increment, finalValue);
        
        setCounts(prev => ({
          ...prev,
          [key]: Math.floor(currentValue)
        }));

        if (step >= steps) {
          clearInterval(timer);
          setCounts(prev => ({
            ...prev,
            [key]: finalValue
          }));
        }
      }, stepDuration);
    });
  }, []);

  const stats = [
    {
      icon: Users,
      label: 'Active Keys',
      value: counts.activeKeys.toLocaleString(),
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: Award,
      label: 'Shards Minted',
      value: counts.shardsMinted.toLocaleString(),
      color: 'from-purple-500 to-violet-600'
    },
    {
      icon: Database,
      label: 'Data Vaults',
      value: counts.totalPools.toLocaleString(),
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: TrendingUp,
      label: 'Total Revenue (OG)',
      value: `${counts.totalRevenue}K`,
      color: 'from-orange-500 to-red-600'
    }
  ];

  return (
    <div className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="glass-morphism rounded-xl p-6 text-center hover:scale-105 transition-transform"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg w-fit mx-auto mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl md:text-3xl font-bold text-text count-up mb-1">
                {stat.value}
              </div>
              <div className="text-muted text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Partners Strip */}
        <div className="mt-16 text-center">
          <p className="text-muted text-sm mb-8">Built on 0G Labs infrastructure</p>
          <div className="flex items-center justify-center gap-8 opacity-60">
            <div className="text-muted font-semibold">0G Chain</div>
            <div className="w-1 h-1 bg-muted rounded-full"></div>
            <div className="text-muted font-semibold">0G Storage</div>
            <div className="w-1 h-1 bg-muted rounded-full"></div>
            <div className="text-muted font-semibold">0G Compute</div>
            <div className="w-1 h-1 bg-muted rounded-full"></div>
            <div className="text-muted font-semibold">0G DA</div>
          </div>
        </div>
      </div>
    </div>
  );
}