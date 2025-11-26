
'use client';
import React, { useRef, useEffect } from 'react';
import { Group, Rect, Line, Circle } from 'react-konva';

interface PositionToolProps {
    id: string;
    shapeProps: any;
    isSelected: boolean;
    onSelect: () => void;
    onChange: (newAttrs: any) => void;
    onDragEnd: () => void;
}

const PositionTool: React.FC<PositionToolProps> = ({ id, shapeProps, isSelected, onSelect, onChange, onDragEnd }) => {
    const groupRef = useRef<any>();

    const { type, x, y, width, profitHeight, lossHeight } = shapeProps;
    const isShort = type === 'short-position';
    
    const profitColor = !isShort ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)';
    const profitBorderColor = !isShort ? '#4CAF50' : '#f44336';
    const lossColor = !isShort ? 'rgba(244, 67, 54, 0.3)' : 'rgba(76, 175, 80, 0.3)';
    const lossBorderColor = !isShort ? '#f44336' : '#4CAF50';
    
    const entryY = profitHeight;

    const handleDragMove = (e: any) => {
        onChange({
            ...shapeProps,
            x: e.target.x(),
            y: e.target.y(),
        });
    };

    const handleDragEndInternal = (e: any) => {
        handleDragMove(e);
        onDragEnd();
    };

    return (
        <Group
            ref={groupRef}
            name={id}
            x={x}
            y={y}
            draggable={isSelected}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEndInternal}
            onClick={onSelect}
            onTap={onSelect}
        >
            <Rect
                name={`${id}-body`}
                width={width}
                height={profitHeight + lossHeight}
                onClick={onSelect}
                onTap={onSelect}
            />
            {/* Profit Zone */}
            <Rect
                name={`${id}-body-profit`}
                width={width}
                height={profitHeight}
                fill={profitColor}
                stroke={profitBorderColor}
                strokeWidth={1}
            />
            {/* Loss Zone */}
            <Rect
                name={`${id}-body-loss`}
                y={profitHeight}
                width={width}
                height={lossHeight}
                fill={lossColor}
                stroke={lossBorderColor}
                strokeWidth={1}
            />
            {/* Entry Line */}
            <Line
                points={[0, entryY, width, entryY]}
                stroke="#2196F3"
                strokeWidth={1}
                dash={[4, 4]}
            />
        </Group>
    );
};

export default PositionTool;

    