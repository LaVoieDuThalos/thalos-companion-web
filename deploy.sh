#!/bin/bash

export VITE_APP_VERSION=2.1.0
npm run build
echo "Removing previous version ..."
rm -rf /c/dev/nginx-1.30.5/html/thalos-companion-web/*
echo "Installing new version ..."
cp -r dist/* /c/dev/nginx-1.30.5/html/thalos-companion-web
echo "New version deployed ! : http://localhost/thalos-companion-web"


