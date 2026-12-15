import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

/**
 * ACE EdgeWatch 2026 visual header.
 * Android, iOS, tablet and React Native Web compatible.
 * No health counters, buttons, or platform-specific dependencies.
 *
 * Required local assets in ./assets/:
 *   header_background.png
 *   pulse_line.png
 *   aaa_logo_from_mockup.png  (replace with approved company logo)
 */
export type EdgeWatchHeaderProps = {
  version?: string;
  style?: object;
};

const background = require('./assets/header_background.png');
const pulse = require('./assets/pulse_line.png');
const logo = require('./assets/aaa_logo_from_mockup.png');

export default function EdgeWatchHeader({
  version = 'v1.0',
  style,
}: EdgeWatchHeaderProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const width = measuredWidth || windowWidth;
  const compact = width < 600;
  // Reference proportions: 878 x 342.  Give phone layouts enough height to
  // keep the identity readable and avoid text overlapping the pulse image.
  const height = compact ? Math.max(235, width * 0.58) : width * (342 / 878);
  const factor = Math.min(width / 878, 1.5);
  const inset = compact ? 18 : 44 * factor;

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && Math.abs(nextWidth - measuredWidth) > 1) {
      setMeasuredWidth(nextWidth);
    }
  };

  return (
    <View onLayout={onLayout} style={[styles.container, style]}>
      <ImageBackground
        source={background}
        resizeMode="cover"
        imageStyle={styles.backgroundImage}
        style={[styles.hero, { height }]}
      >
        <View style={[styles.topRow, {
          left: inset,
          right: inset,
          top: compact ? 15 : 28 * factor,
        }]}>
          <Image
            source={logo}
            resizeMode="contain"
            accessibilityLabel="Automobile Club of Southern California"
            style={{
              width: compact ? Math.min(width * 0.57, 265) : width * 0.43,
              height: compact ? 50 : 88 * factor,
            }}
          />
          {!compact && (
            <View style={styles.topRight}>
              <View style={[styles.separator, { height: 45 * factor }]} />
              <Text style={[styles.categories, {
                fontSize: 16 * factor,
                letterSpacing: 2.2 * factor,
              }]}>EUC  •  VDI  •  CLOUD  •  INTUNE</Text>
            </View>
          )}
        </View>

        {compact && (
          <Text style={[styles.categories, {
            top: 78,
            left: inset,
            right: inset,
            fontSize: width < 380 ? 10 : 11,
            letterSpacing: width < 380 ? 1.3 : 2,
          }]}>EUC  •  VDI  •  CLOUD  •  INTUNE</Text>
        )}

        <View style={[styles.brandRow, {
          left: inset,
          right: inset,
          top: compact ? 116 : height * 0.437,
        }]}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.65}
            style={[styles.title, {
              fontSize: compact ? Math.min(35, width * 0.075) : 55 * factor,
            }]}
          >
            <Text style={styles.titleStrong}>ACE</Text> EdgeWatch 2026
          </Text>
          <Text style={[styles.version, {
            fontSize: compact ? 12 : 22 * factor,
            marginLeft: compact ? 5 : 9 * factor,
          }]}>{version}</Text>
        </View>

        <View style={[styles.goldLine, {
          left: inset + (compact ? 0 : 16 * factor),
          top: compact ? 166 : height * 0.665,
          width: compact ? 88 : 160 * factor,
          height: compact ? 3 : 4 * factor,
        }]} />

        <Text style={[styles.tagline, {
          left: inset + (compact ? 0 : 16 * factor),
          top: compact ? 184 : height * 0.737,
          fontSize: compact ? (width < 380 ? 10 : 12) : 22 * factor,
          letterSpacing: compact ? 2.0 : 5.2 * factor,
        }]}>CHECK THE CLOUD’S PULSE</Text>

        <Image
          source={pulse}
          resizeMode="stretch"
          accessibilityIgnoresInvertColors
          style={[styles.pulse, {
            width: compact ? width * 0.46 : width * 0.43,
            height: compact ? 53 : 105 * factor,
            right: 0,
            bottom: compact ? 0 : 13 * factor,
          }]}
        />
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', overflow: 'hidden', backgroundColor: '#061626' },
  hero: { width: '100%', position: 'relative', overflow: 'hidden' },
  backgroundImage: { width: '100%', height: '100%' },
  topRow: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 40 },
  separator: { width: 1, backgroundColor: 'rgba(235,242,250,0.75)' },
  categories: { color: '#E7EDF8', fontWeight: '600' },
  brandRow: { position: 'absolute', flexDirection: 'row', alignItems: 'baseline' },
  title: { color: '#F6F7FB', fontWeight: '300', flexShrink: 1 },
  titleStrong: { fontWeight: '800' },
  version: { color: '#00C8FA', fontWeight: '700' },
  goldLine: { position: 'absolute', backgroundColor: '#F8BF30' },
  tagline: { position: 'absolute', color: '#EDF1F9', fontWeight: '400' },
  pulse: { position: 'absolute' },
});
