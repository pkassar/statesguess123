import { useEffect, useRef, useState } from 'react'
import { MapContainer, GeoJSON, useMap } from 'react-leaflet'
import L from 'leaflet'
import './GameMap.css'

// Fix for default marker icons in Leaflet with Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function MapUpdater({ foundStates }) {
  const map = useMap()

  useEffect(() => {
    // Set initial view to show all of USA
    map.setView([39.8283, -98.5795], 4)
  }, [map])

  return null
}

function GameMap({ foundStates, lastFoundState, yellowHighlightState }) {
  const geoJsonRef = useRef(null)
  const alaskaGeoJsonRef = useRef(null)
  const hawaiiGeoJsonRef = useRef(null)

  // Load US states GeoJSON data from local file
  const [geoJsonData, setGeoJsonData] = useState(null)
  const [alaskaData, setAlaskaData] = useState(null)
  const [hawaiiData, setHawaiiData] = useState(null)

  useEffect(() => {
    // Load from local public folder for offline support
    const baseUrl = import.meta.env.BASE_URL || '/'
    fetch(`${baseUrl}us-states.json`)
      .then(response => response.json())
      .then(data => {
        // Separate Alaska and Hawaii for inset maps
        const alaska = data.features.find(f => {
          const name = f.properties.name || f.properties.NAME || f.properties.NAME_1 || f.properties.state || f.properties.STATE
          return name === 'Alaska'
        })
        const hawaii = data.features.find(f => {
          const name = f.properties.name || f.properties.NAME || f.properties.NAME_1 || f.properties.state || f.properties.STATE
          return name === 'Hawaii'
        })
        
        // Create separate GeoJSON for Alaska and Hawaii
        if (alaska) {
          setAlaskaData({ type: 'FeatureCollection', features: [alaska] })
        }
        if (hawaii) {
          setHawaiiData({ type: 'FeatureCollection', features: [hawaii] })
        }
        
        // Remove Alaska and Hawaii from main map
        const mainStates = data.features.filter(f => {
          const name = f.properties.name || f.properties.NAME || f.properties.NAME_1 || f.properties.state || f.properties.STATE
          return name !== 'Alaska' && name !== 'Hawaii'
        })
        setGeoJsonData({ ...data, features: mainStates })
      })
      .catch(error => {
        console.error('Error loading GeoJSON:', error)
        setGeoJsonData(null)
      })
  }, [])

  // Update map styles and tooltips when foundStates changes
  useEffect(() => {
    if (geoJsonRef.current && geoJsonData) {
      const layer = geoJsonRef.current
      layer.eachLayer((featureLayer) => {
        const feature = featureLayer.feature
        const stateName = getStateNameRef.current(feature)
        const isFound = foundStates.has(stateName)
        const isLastFound = stateName === lastFoundState
        const isYellowHighlight = stateName === yellowHighlightState
        
        // Yellow for highlighted already-found state, dark green for last found, regular green for other found states
        let fillColor, fillOpacity, weight
        if (isYellowHighlight) {
          fillColor = '#ffc107'
          fillOpacity = 0.8
          weight = 2
        } else if (isLastFound) {
          fillColor = '#2e7d32'
          fillOpacity = 0.85
          weight = 2
        } else if (isFound) {
          fillColor = '#4caf50'
          fillOpacity = 0.7
          weight = 1
        } else {
          fillColor = '#9e9e9e'
          fillOpacity = 0.4
          weight = 1
        }
        
        featureLayer.setStyle({
          fillColor: fillColor,
          fillOpacity: fillOpacity,
          color: '#333',
          weight: weight,
          opacity: 0.8,
        })

        // Add tooltip for found states
        if (isFound) {
          featureLayer.bindTooltip(stateName, {
            permanent: false,
            direction: 'center',
            className: 'state-tooltip'
          })
        } else {
          // Remove tooltip for unfound states
          if (featureLayer.getTooltip()) {
            featureLayer.unbindTooltip()
          }
        }
      })
    }
  }, [foundStates, lastFoundState, yellowHighlightState, geoJsonData])

  const getStateName = (feature) => {
    // Try different possible property names
    return feature.properties.name || 
           feature.properties.NAME || 
           feature.properties.NAME_1 ||
           feature.properties.state ||
           feature.properties.STATE ||
           'Unknown'
  }

  const getStateStyle = (feature) => {
    const stateName = getStateName(feature)
    const isFound = foundStates.has(stateName)
    const isLastFound = stateName === lastFoundState
    const isYellowHighlight = stateName === yellowHighlightState

    // Yellow for highlighted already-found state, dark green for last found, regular green for other found states
    let fillColor, fillOpacity, weight
    if (isYellowHighlight) {
      fillColor = '#ffc107'
      fillOpacity = 0.8
      weight = 2
    } else if (isLastFound) {
      fillColor = '#2e7d32'
      fillOpacity = 0.85
      weight = 2
    } else if (isFound) {
      fillColor = '#4caf50'
      fillOpacity = 0.7
      weight = 1
    } else {
      fillColor = '#9e9e9e'
      fillOpacity = 0.4
      weight = 1
    }

    return {
      fillColor: fillColor,
      fillOpacity: fillOpacity,
      color: '#333',
      weight: weight,
      opacity: 0.8,
    }
  }

  // Make getStateName available for useEffect
  const getStateNameRef = useRef(getStateName)
  getStateNameRef.current = getStateName

  const onEachFeature = (feature, layer) => {
    const stateName = getStateName(feature)
    const isFound = foundStates.has(stateName)
    
    // Add tooltip only for found states
    if (isFound) {
      layer.bindTooltip(stateName, {
        permanent: false,
        direction: 'center',
        className: 'state-tooltip'
      })
    }
  }

  // Helper function to update inset map styles
  const updateInsetMap = (ref, data, stateName) => {
    if (ref.current && data) {
      const layer = ref.current
      layer.eachLayer((featureLayer) => {
        const isFound = foundStates.has(stateName)
        const isLastFound = stateName === lastFoundState
        const isYellowHighlight = stateName === yellowHighlightState
        
        let fillColor, fillOpacity, weight
        if (isYellowHighlight) {
          fillColor = '#ffc107'
          fillOpacity = 0.8
          weight = 2
        } else if (isLastFound) {
          fillColor = '#2e7d32'
          fillOpacity = 0.85
          weight = 2
        } else if (isFound) {
          fillColor = '#4caf50'
          fillOpacity = 0.7
          weight = 1
        } else {
          fillColor = '#9e9e9e'
          fillOpacity = 0.4
          weight = 1
        }
        
        featureLayer.setStyle({
          fillColor: fillColor,
          fillOpacity: fillOpacity,
          color: '#333',
          weight: weight,
          opacity: 0.8,
        })
        
        if (isFound) {
          featureLayer.bindTooltip(stateName, {
            permanent: false,
            direction: 'center',
            className: 'state-tooltip'
          })
        }
      })
    }
  }

  // Update inset maps when states change
  useEffect(() => {
    updateInsetMap(alaskaGeoJsonRef, alaskaData, 'Alaska')
  }, [foundStates, lastFoundState, yellowHighlightState, alaskaData])

  useEffect(() => {
    updateInsetMap(hawaiiGeoJsonRef, hawaiiData, 'Hawaii')
  }, [foundStates, lastFoundState, yellowHighlightState, hawaiiData])

  return (
    <div className="game-map">
      <MapContainer
        center={[39.8283, -98.5795]}
        zoom={4}
        minZoom={3}
        maxZoom={6}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <MapUpdater foundStates={foundStates} />
        {geoJsonData && (
          <GeoJSON
            key={Array.from(foundStates).join(',')}
            ref={geoJsonRef}
            data={geoJsonData}
            style={getStateStyle}
            onEachFeature={onEachFeature}
          />
        )}
      </MapContainer>
      
      {/* Alaska Inset */}
      {alaskaData && (
        <div className="map-inset map-inset-alaska">
          <MapContainer
            center={[64.2008, -149.4937]}
            zoom={3}
            minZoom={3}
            maxZoom={5}
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            attributionControl={false}
          >
            <GeoJSON
              ref={alaskaGeoJsonRef}
              data={alaskaData}
              style={getStateStyle}
              onEachFeature={onEachFeature}
            />
          </MapContainer>
        </div>
      )}
      
      {/* Hawaii Inset */}
      {hawaiiData && (
        <div className="map-inset map-inset-hawaii">
          <MapContainer
            center={[20.7969, -157.4983]}
            zoom={5}
            minZoom={5}
            maxZoom={7}
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            attributionControl={false}
          >
            <GeoJSON
              ref={hawaiiGeoJsonRef}
              data={hawaiiData}
              style={getStateStyle}
              onEachFeature={onEachFeature}
            />
          </MapContainer>
        </div>
      )}
    </div>
  )
}

export default GameMap

