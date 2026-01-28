"use client";
import React, { useState } from 'react';
import { Stage, Layer, Line, Circle, Text, Rect, Group, Label, Tag } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';

interface Point { x: number; y: number; }
interface Equipment {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  modelName: string;
  equipName: string;
  customName: string;
  showElectric: boolean;
  showGas: boolean;
  rotation: number;
}

const RoomCanvas = () => {
  const [points, setPoints] = useState<Point[]>([]);
  const [curMousePos, setCurMousePos] = useState<Point>({ x: 0, y: 0 });
  const [isClosed, setIsClosed] = useState(false);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const addTable = () => {
    const newTable: Equipment = {
      id: `table-${Date.now()}`,
      x: 200,
      y: 200,
      width: 150,
      height: 75,
      modelName: "ST-1500 (Basic)",
      equipName: "실험용 테이블",
      customName: "분석용 메인 테이블",
      showElectric: true,
      showGas: true,
      rotation: 0,
    };
    setEquipments([...equipments, newTable]);
  };

  const toggleUtility = (id: string, type: 'E' | 'G') => {
    setEquipments(equipments.map(eq => {
      if (eq.id === id) {
        return type === 'E' 
          ? { ...eq, showElectric: !eq.showElectric } 
          : { ...eq, showGas: !eq.showGas };
      }
      return eq;
    }));
  };

  const rotateEquipment = (id: string) => {
    setEquipments(equipments.map(eq => 
      eq.id === id ? { ...eq, rotation: (eq.rotation + 90) % 360 } : eq
    ));
  };

  const handleStageClick = (e: KonvaEventObject<MouseEvent>) => {
    if (isClosed) return;
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos) return;

    if (points.length > 2) {
      const firstPoint = points[0];
      const distance = Math.sqrt(Math.pow(firstPoint.x - pos.x, 2) + Math.pow(firstPoint.y - pos.y, 2));
      if (distance < 20) { setIsClosed(true); return; }
    }
    setPoints([...points, pos]);
  };

  const getSegmentData = (p1: Point, p2: Point) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const mm = Math.round(distance * 10);
    const midpoint = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    return { mm, midpoint };
  };

  return (
    <div className="flex flex-col items-center bg-gray-50 p-6 rounded-2xl shadow-xl">
      <div className="mb-6 flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <button 
          onClick={() => { setPoints([]); setIsClosed(false); setEquipments([]); setHoveredId(null); setSelectedId(null); }} 
          className="px-5 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-all font-bold"
        >
          전체 초기화
        </button>
        <button 
          onClick={addTable} 
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-bold shadow-md"
        >
          ＋ 장비 추가 (1500x750)
        </button>
      </div>

      <Stage 
        width={800} height={600} 
        className="bg-white border border-slate-300 rounded-xl shadow-inner"
        onClick={handleStageClick}
        onMouseMove={(e) => {
          const pos = e.target.getStage()?.getPointerPosition();
          if (pos) setCurMousePos(pos);
        }}
      >
        <Layer>
          <Text text="Naju Lab Layout - Setup: Double-click Equipment" x={20} y={20} fill="#94a3b8" fontStyle="italic" />

          <Line 
            points={points.concat(isClosed ? [] : [curMousePos]).flatMap(p => [p.x, p.y])} 
            stroke="#4f46e5" strokeWidth={3} closed={isClosed} fill={isClosed ? "rgba(79, 70, 229, 0.05)" : undefined} 
          />

          {points.map((p, i) => {
            const nextP = isClosed ? points[(i + 1) % points.length] : points[i + 1] || (!isClosed && i === points.length - 1 ? curMousePos : null);
            if (!nextP) return null;
            const { mm, midpoint } = getSegmentData(p, nextP);
            return (
              <Label key={`len-${i}`} x={midpoint.x} y={midpoint.y} listening={false}>
                <Tag fill="white" stroke="#cbd5e1" strokeWidth={1} cornerRadius={4} />
                <Text text={`${mm}mm`} padding={4} fontSize={10} fill="#475569" fontStyle="bold" />
              </Label>
            );
          })}
          
          {equipments.map((eq) => (
            <Group 
              key={eq.id} x={eq.x} y={eq.y} draggable 
              rotation={eq.rotation}
              onDblClick={() => setSelectedId(eq.id)}
              onMouseEnter={(e) => {
                setHoveredId(eq.id);
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'pointer';
              }} 
              onMouseLeave={(e) => {
                setHoveredId(null);
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'default';
              }}
            >
              <Rect width={eq.width} height={eq.height} fill="#fcd34d" stroke={selectedId === eq.id ? "#4f46e5" : "#d97706"} strokeWidth={selectedId === eq.id ? 3 : 2} cornerRadius={4} shadowBlur={hoveredId === eq.id ? 15 : 0} />
              <Text text={eq.customName} x={10} y={eq.height / 2 - 6} fontSize={12} fill="#92400e" fontStyle="bold" />
              
              <Group x={eq.width - 40} y={-10}>
                {eq.showElectric ? (
                  <Group>
                    <Circle radius={8} fill="#3b82f6" stroke="white" strokeWidth={1} />
                    <Text text="E" x={-4} y={-5} fontSize={10} fill="white" fontStyle="bold" listening={false} />
                  </Group>
                ) : null}
                {eq.showGas ? (
                  <Group x={18}>
                    <Circle radius={8} fill="#ef4444" stroke="white" strokeWidth={1} />
                    <Text text="G" x={-4} y={-5} fontSize={10} fill="white" fontStyle="bold" listening={false} />
                  </Group>
                ) : null}
              </Group>

              {selectedId === eq.id && (
                <Group x={eq.width + 10} y={0} rotation={-eq.rotation}>
                  <Rect width={110} height={85} fill="#1e293b" cornerRadius={8} shadowBlur={10} />
                  <Group x={10} y={10} onClick={() => toggleUtility(eq.id, 'E')}>
                    <Rect width={90} height={18} fill={eq.showElectric ? "#3b82f6" : "#475569"} cornerRadius={4} />
                    <Text text={eq.showElectric ? "Electric ON" : "Electric OFF"} x={10} y={4} fontSize={10} fill="white" />
                  </Group>
                  <Group x={10} y={32} onClick={() => toggleUtility(eq.id, 'G')}>
                    <Rect width={90} height={18} fill={eq.showGas ? "#ef4444" : "#475569"} cornerRadius={4} />
                    <Text text={eq.showGas ? "Gas ON" : "Gas OFF"} x={20} y={4} fontSize={10} fill="white" />
                  </Group>
                  <Group x={10} y={54} onClick={() => rotateEquipment(eq.id)}>
                    <Rect width={90} height={18} fill="#10b981" cornerRadius={4} />
                    <Text text="Rotate ↻ 90°" x={15} y={4} fontSize={10} fill="white" fontStyle="bold" />
                  </Group>
                </Group>
              )}

              {hoveredId === eq.id && !selectedId && (
                <Label x={eq.width / 2} y={-15} listening={false} rotation={-eq.rotation}>
                  <Tag fill="#1e293b" pointerDirection="down" pointerWidth={10} pointerHeight={10} cornerRadius={8} />
                  <Text text={`[모델] ${eq.modelName}\n[장비] ${eq.equipName}\n[별칭] ${eq.customName}`} fontSize={12} padding={12} fill="white" lineHeight={1.4} />
                </Label>
              )}
            </Group>
          ))}

          {points.map((p, i) => (
            <Circle 
              key={i} 
              x={p.x} 
              y={p.y} 
              radius={i === 0 && !isClosed ? 8 : 5} 
              fill={i === 0 && !isClosed ? "#ef4444" : "#4f46e5"} 
              stroke="white" 
              strokeWidth={2} 
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default RoomCanvas;