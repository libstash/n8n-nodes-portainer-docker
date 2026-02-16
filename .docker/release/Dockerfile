FROM node:alpine

RUN apk add --no-cache openssh-client git

RUN echo -e "[safe]\n\tdirectory = /root/package" > ~/.gitconfig

COPY docker-entrypoint.sh /

ENTRYPOINT ["/docker-entrypoint.sh"]