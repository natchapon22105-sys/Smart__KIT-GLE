module.exports = ({ config }) => {
  const plugins = config.plugins ?? [];
  const allowHttpBackend = process.env.ALLOW_HTTP_BACKEND === 'true';
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  const apiHost = apiUrl ? new URL(apiUrl).hostname : null;
  const buildProperties =
    allowHttpBackend
      ? [['expo-build-properties', { android: { usesCleartextTraffic: true } }]]
      : [];

  return {
    ...config,
    plugins: [...plugins, ...buildProperties],
    ...(allowHttpBackend && apiUrl?.startsWith('http://') && apiHost
      ? {
          ios: {
            ...config.ios,
            infoPlist: {
              ...config.ios?.infoPlist,
              NSAppTransportSecurity: {
                ...config.ios?.infoPlist?.NSAppTransportSecurity,
                NSExceptionDomains: {
                  ...config.ios?.infoPlist?.NSAppTransportSecurity?.NSExceptionDomains,
                  [apiHost]: {
                    NSExceptionAllowsInsecureHTTPLoads: true,
                  },
                },
              },
            },
          },
        }
      : {}),
  };
};
