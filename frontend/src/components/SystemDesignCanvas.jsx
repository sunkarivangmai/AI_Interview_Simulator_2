import React, { useState } from 'react';
import { Layers, Plus, Trash2, CheckCircle2 } from 'lucide-react';

const ARCHITECTURE_NODES = [
  { type: 'Client / CDN', color: 'border-cyan-500 bg-cyan-950/40 text-cyan-300' },
  { type: 'API Gateway', color: 'border-indigo-500 bg-indigo-950/40 text-indigo-300' },
  { type: 'Load Balancer', color: 'border-purple-500 bg-purple-950/40 text-purple-300' },
  { type: 'Auth Service', color: 'border-emerald-500 bg-emerald-950/40 text-emerald-300' },
  { type: 'Core App Node', color: 'border-blue-500 bg-blue-950/40 text-blue-300' },
  { type: 'Redis Cache', color: 'border-red-500 bg-red-950/40 text-red-300' },
  { type: 'MongoDB / SQL', color: 'border-amber-500 bg-amber-950/40 text-amber-300' },
  { type: 'Kafka Message Queue', color: 'border-teal-500 bg-teal-950/40 text-teal-300' },
];

export const SystemDesignCanvas = ({ onChange }) => {
  const [placedNodes, setPlacedNodes] = useState([
    { id: 1, type: 'API Gateway', title: 'API Gateway (Kong)', x: 60, y: 40 },
    { id: 2, type: 'Core App Node', title: 'User Microservice', x: 260, y: 40 },
    { id: 3, type: 'Redis Cache', title: 'Redis Cluster', x: 460, y: 40 },
  ]);

  const addNode = (nodeTemplate) => {
    const newNode = {
      id: Date.now(),
      type: nodeTemplate.type,
      title: `${nodeTemplate.type} #${placedNodes.length + 1}`,
      x: Math.floor(Math.random() * 300) + 50,
      y: Math.floor(Math.random() * 120) + 40,
    };
    const updated = [...placedNodes, newNode];
    setPlacedNodes(updated);
    if (onChange) onChange(JSON.stringify(updated));
  };

  const removeNode = (id) => {
    const updated = placedNodes.filter((n) => n.id !== id);
    setPlacedNodes(updated);
    if (onChange) onChange(JSON.stringify(updated));
  };

  return (
    <div className="flex flex-col h-full rounded-2xl bg-gray-900 border border-gray-800 overflow-hidden shadow-glass">
      {/* Canvas Controls Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-950 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            System Design Architecture Canvas
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{placedNodes.length} Architectural Components Placed</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-3 bg-gray-950/60 border-b border-gray-800 flex flex-wrap gap-2">
        {ARCHITECTURE_NODES.map((tmpl) => (
          <button
            key={tmpl.type}
            onClick={() => addNode(tmpl)}
            className={`px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all hover:scale-105 ${tmpl.color}`}
          >
            <Plus className="w-3.5 h-3.5" />
            {tmpl.type}
          </button>
        ))}
      </div>

      {/* Interactive Drag/Drop Visual Area */}
      <div className="relative h-80 w-full bg-dark-900 p-6 overflow-auto border-dashed border-gray-800 grid grid-cols-1 md:grid-cols-3 gap-4">
        {placedNodes.map((node) => {
          const match = ARCHITECTURE_NODES.find((n) => n.type === node.type);
          return (
            <div
              key={node.id}
              className={`p-4 rounded-xl border flex flex-col justify-between shadow-lg transition-all ${
                match ? match.color : 'border-gray-700 bg-gray-800 text-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider">{node.type}</span>
                <button
                  onClick={() => removeNode(node.id)}
                  className="p-1 text-gray-400 hover:text-red-400 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={node.title}
                onChange={(e) => {
                  const updated = placedNodes.map((n) =>
                    n.id === node.id ? { ...n, title: e.target.value } : n
                  );
                  setPlacedNodes(updated);
                  if (onChange) onChange(JSON.stringify(updated));
                }}
                className="mt-2 bg-black/40 border border-white/10 rounded px-2 py-1 text-xs font-medium text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
