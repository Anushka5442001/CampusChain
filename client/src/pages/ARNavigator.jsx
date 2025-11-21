import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'

function Building({ position, name, color = '#00F5FF' }) {

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[2, 3, 2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Text
        position={[0, 2.5, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {name}
      </Text>
    </group>
  )
}

function Marker({ position, label }) {
  return (
    <group position={position}>
      <mesh>
        <coneGeometry args={[0.2, 0.5, 8]} />
        <meshStandardMaterial color="#39FF14" />
      </mesh>
      <Text
        position={[0, 0.8, 0]}
        fontSize={0.2}
        color="#39FF14"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#00F5FF" />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>

      {/* Buildings */}
      <Building position={[-5, 1.5, -5]} name="Library" color="#00F5FF" />
      <Building position={[5, 1.5, -5]} name="Cafeteria" color="#BF00FF" />
      <Building position={[-5, 1.5, 5]} name="Gym" color="#39FF14" />
      <Building position={[5, 1.5, 5]} name="Auditorium" color="#00F5FF" />
      <Building position={[0, 1.5, 0]} name="Main Building" color="#FF6B6B" />

      {/* Markers */}
      <Marker position={[-3, 0.5, -3]} label="You are here" />
    </>
  )
}

const ARNavigator = () => {
  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">AR College Navigator</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          This is a simulated representation of the planned AR navigation feature. 
          In the full implementation, this would use your device's camera and AR capabilities 
          to overlay directional markers and building information in real-time.
        </p>

        <div className="glass rounded-2xl p-6 mb-6">
          <div className="h-[600px] rounded-xl overflow-hidden bg-gray-900">
            <Canvas camera={{ position: [10, 10, 10], fov: 60 }}>
              <Scene />
              <OrbitControls enableDamping dampingFactor={0.05} />
            </Canvas>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Interactive Map</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Navigate the 3D campus map using mouse controls. Click and drag to rotate, scroll to zoom.
            </p>
          </div>
          <div className="glass rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Building Labels</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Each building is labeled with its name. The green marker shows your current location.
            </p>
          </div>
          <div className="glass rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Future AR Features</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Full AR implementation will include real-time camera overlay, turn-by-turn directions, 
              and building information on tap.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ARNavigator

