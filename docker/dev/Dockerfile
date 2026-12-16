# Use the official Node js image as our base

FROM node:24-alpine
# Set the working deractory inside the container
WORKDIR /user/src/app

# copy package.json files
COPY package*.json  ./

# install app depenadance
RUN npm install 


# copy the rest of the app's source cpode into the container

COPY . .

# Expose the PORT the app will run
EXPOSE 5000

# The command to run app
CMD ["npm", "run","dev"]